const mongoose = require('mongoose');
const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const Course = require('../models/Course');
const HttpError = require('../utils/HttpError');
const smsService = require('./smsService');

function normalizeDate(value) {
  const parsed = value instanceof Date ? new Date(value) : new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    throw new HttpError(400, 'Date must be a valid date');
  }

  return new Date(Date.UTC(
    parsed.getUTCFullYear(),
    parsed.getUTCMonth(),
    parsed.getUTCDate(),
  ));
}

async function assertStudentsExist(studentIds) {
  const uniqueIds = [...new Set(studentIds.map(String))];
  const count = await Student.countDocuments({ _id: { $in: uniqueIds } });

  if (count !== uniqueIds.length) {
    throw new HttpError(400, 'One or more students were not found');
  }
}

async function markAttendance({ course, date, records, markedBy }) {
  const normalizedDate = normalizeDate(date);

  if (normalizedDate.getUTCDay() === 0) {
    throw new HttpError(400, 'Attendance cannot be marked on Sunday (weekly holiday)');
  }

  const studentIds = records.map((record) => record.student);

  await assertStudentsExist(studentIds);

  let courseDoc = null;
  if (typeof course === 'string' && course.trim()) {
    const trimmedCourse = course.trim();
    courseDoc = await Course.findOne({
      $or: [
        { code: trimmedCourse.toUpperCase() },
        { name: trimmedCourse },
        ...(mongoose.Types.ObjectId.isValid(trimmedCourse) ? [{ _id: trimmedCourse }] : []),
      ],
    });
  }

  if (courseDoc && courseDoc.semester !== undefined) {
    const students = await Student.find({ _id: { $in: studentIds } });
    const mismatched = students.filter(
      (s) => Number(s.semester) !== Number(courseDoc.semester),
    );
    if (mismatched.length > 0) {
      throw new HttpError(
        400,
        `Cannot mark attendance: Students [${mismatched.map((s) => s.name).join(', ')}] are not in semester ${courseDoc.semester}`,
      );
    }
  }

  const operations = records.map((record) =>
    Attendance.findOneAndUpdate(
      {
        student: record.student,
        course,
        date: normalizedDate,
      },
      {
        $set: {
          status: record.status,
          markedBy,
        },
      },
      {
        upsert: true,
        returnDocument: 'after',
        setDefaultsOnInsert: true,
      },
    ),
  );

  const saved = await Promise.all(operations);

  // Trigger SMS absence alerts for any absent students
  const absentRecords = records.filter((record) => record.status === 'absent');
  let absentAlertsSent = 0;

  if (absentRecords.length > 0) {
    try {
      const absentStudentIds = absentRecords.map((r) => r.student);
      const absentStudents = await Student.find({ _id: { $in: absentStudentIds } });
      const courseLabel = courseDoc ? `${courseDoc.name} (${courseDoc.code})` : course;

      const alertSummary = await smsService.sendBulkAbsenceAlerts({
        course: courseLabel,
        date: normalizedDate,
        students: absentStudents,
      });
      absentAlertsSent = alertSummary.sent || 0;
    } catch (smsError) {
      console.error('[SMS Alert Error]:', smsError.message);
    }
  }

  saved.absentAlertsSent = absentAlertsSent;
  return saved;
}

async function listAttendance(filters = {}, currentUser = null) {
  const filter = {};

  if (currentUser?.role === 'student') {
    const email = String(currentUser.email || '').toLowerCase();
    const prefix = email.split('@')[0];
    const ownStudents = await Student.find({
      $or: [
        { email },
        { email: `${prefix}@gmail.com` },
        { email: `${prefix}@example.com` },
        { enrollmentNumber: prefix.toUpperCase() },
      ],
    }).select('_id');
    const ownStudentIds = ownStudents.map((student) => student._id);

    if (ownStudentIds.length === 0) {
      return [];
    }

    filter.student = ownStudentIds.length === 1
      ? ownStudentIds[0]
      : { $in: ownStudentIds };
  } else if (filters.student) {
    filter.student = filters.student;
  }

  if (filters.course) {
    filter.course = new RegExp(
      filters.course.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      'i',
    );
  }

  if (filters.date) {
    filter.date = normalizeDate(filters.date);
  }

  if (filters.markedBy) {
    filter.markedBy = filters.markedBy;
  }

  return Attendance.find(filter)
    .populate('student', 'name enrollmentNumber department semester')
    .populate('markedBy', 'name email role')
    .sort({ date: -1, createdAt: -1 });
}

async function getAttendanceSummary(studentId, currentUser = null) {
  const student = await Student.findById(studentId);

  if (!student) {
    throw new HttpError(404, 'Student not found');
  }

  if (currentUser?.role === 'student') {
    const email = String(currentUser.email || '').toLowerCase();
    const prefix = email.split('@')[0];
    const isOwner =
      student.email === email ||
      student.email === `${prefix}@gmail.com` ||
      student.email === `${prefix}@example.com` ||
      student.enrollmentNumber?.toLowerCase() === prefix;

    if (!isOwner) {
      throw new HttpError(403, 'You do not have permission to view this attendance');
    }
  }

  const counts = { present: 0, absent: 0, late: 0 };

  const rows = await Attendance.aggregate([
    { $match: { student: student._id } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);

  for (const row of rows) {
    if (Object.prototype.hasOwnProperty.call(counts, row._id)) {
      counts[row._id] = row.count;
    }
  }

  const total = counts.present + counts.absent + counts.late;

  return {
    student: student.toJSON(),
    total,
    ...counts,
  };
}

module.exports = {
  markAttendance,
  listAttendance,
  getAttendanceSummary,
  normalizeDate,
};
