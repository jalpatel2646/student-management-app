const Result = require('../models/Result');
const Student = require('../models/Student');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const HttpError = require('../utils/HttpError');
const { calculateGrade } = require('../models/Result');

async function assertStudentExists(id) {
  const student = await Student.findById(id);
  if (!student) throw new HttpError(404, 'Student not found');
  return student;
}

async function assertCourseExists(id) {
  const course = await Course.findById(id);
  if (!course) throw new HttpError(404, 'Course not found');
  return course;
}

async function recordResult({ student, course, marks, remarks, recordedBy }) {
  const studentDoc = await assertStudentExists(student);
  const courseDoc = await assertCourseExists(course);

  if (Number(studentDoc.semester) !== Number(courseDoc.semester)) {
    throw new HttpError(
      400,
      `Cannot record result: Student belongs to semester ${studentDoc.semester}, but subject is in semester ${courseDoc.semester}`,
    );
  }

  // Ensure enrollment exists
  await Enrollment.findOneAndUpdate(
    { student, course },
    {
      $setOnInsert: {
        student,
        course,
        faculty: courseDoc.faculty || null,
        status: 'enrolled',
        enrolledBy: recordedBy,
      },
    },
    { upsert: true, setDefaultsOnInsert: true },
  );

  const grade = calculateGrade(marks);

  const result = await Result.findOneAndUpdate(
    { student, course },
    {
      $set: {
        marks,
        grade,
        remarks: remarks || '',
        recordedBy,
      },
    },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
  );

  return result.populate(['student', 'course', 'recordedBy']);
}

async function listResults(filters = {}, currentUser = null) {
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
    const ownStudentIds = ownStudents.map((item) => item._id);
    if (ownStudentIds.length === 0) return [];
    filter.student = ownStudentIds.length === 1 ? ownStudentIds[0] : { $in: ownStudentIds };
  } else {
    if (filters.student) filter.student = filters.student;
    if (filters.course) filter.course = filters.course;
  }

  return Result.find(filter)
    .populate('student', 'name enrollmentNumber department semester')
    .populate('course', 'name code credits semester')
    .populate('recordedBy', 'name email role')
    .sort({ createdAt: -1 });
}

async function getTranscript(studentId, currentUser = null) {
  const student = await assertStudentExists(studentId);

  if (currentUser?.role === 'student') {
    const email = String(currentUser.email || '').toLowerCase();
    const prefix = email.split('@')[0];
    const isOwner =
      student.email === email ||
      student.email === `${prefix}@gmail.com` ||
      student.email === `${prefix}@example.com` ||
      student.enrollmentNumber?.toLowerCase() === prefix;

    if (!isOwner) {
      throw new HttpError(403, 'You do not have permission to view this transcript');
    }
  }

  const results = await Result.find({ student: studentId })
    .populate('course', 'name code credits semester')
    .sort({ 'course.semester': 1, 'course.code': 1 });

  const totalMarks = results.reduce((sum, result) => sum + result.marks, 0);
  const average = results.length > 0 ? Number((totalMarks / results.length).toFixed(2)) : 0;

  return {
    student: student.toJSON(),
    results: results.map((result) => result.toJSON()),
    summary: {
      totalCourses: results.length,
      averageMarks: average,
      grades: results.reduce((counts, result) => {
        counts[result.grade] = (counts[result.grade] || 0) + 1;
        return counts;
      }, {}),
    },
  };
}

async function deleteResult(id) {
  const result = await Result.findByIdAndDelete(id);
  if (!result) throw new HttpError(404, 'Result not found');
  return result;
}

module.exports = { recordResult, listResults, getTranscript, deleteResult };
