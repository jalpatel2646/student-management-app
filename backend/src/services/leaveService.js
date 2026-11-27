const Leave = require('../models/Leave');
const Student = require('../models/Student');
const HttpError = require('../utils/HttpError');

function normalizeDate(value) {
  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    throw new HttpError(400, 'Date must be a valid date');
  }

  return new Date(Date.UTC(
    parsed.getUTCFullYear(),
    parsed.getUTCMonth(),
    parsed.getUTCDate(),
  ));
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function resolveStudentForUser(user) {
  if (!user) {
    throw new HttpError(401, 'Authentication required');
  }

  const email = String(user.email || '').trim().toLowerCase();
  const prefix = email.split('@')[0];
  const name = String(user.name || '').trim();

  // 1. Search by email (exact, case-insensitive, or common aliases), or enrollment number matching email prefix
  const queryConditions = [];
  if (email) {
    queryConditions.push({ email });
    queryConditions.push({ email: { $regex: new RegExp(`^${escapeRegExp(email)}$`, 'i') } });
  }
  if (prefix) {
    queryConditions.push({ email: `${prefix}@gmail.com` });
    queryConditions.push({ email: `${prefix}@example.com` });
    queryConditions.push({ enrollmentNumber: prefix.toUpperCase() });
    queryConditions.push({ enrollmentNumber: { $regex: new RegExp(`^${escapeRegExp(prefix)}$`, 'i') } });
  }

  let student = null;
  if (queryConditions.length > 0) {
    student = await Student.findOne({ $or: queryConditions });
  }

  // 2. Search by matching student name if available
  if (!student && name) {
    student = await Student.findOne({
      name: { $regex: new RegExp(`^${escapeRegExp(name)}$`, 'i') },
    });
  }

  // 3. If no student record exists yet for this student account, automatically create one
  if (!student) {
    let enrollmentNumber = prefix.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    if (enrollmentNumber.length < 3) {
      enrollmentNumber = `STU${Math.floor(100000 + Math.random() * 900000)}`;
    }
    const existsEnrollment = await Student.exists({ enrollmentNumber });
    if (existsEnrollment) {
      enrollmentNumber = `${enrollmentNumber.slice(0, 24)}_${Math.floor(1000 + Math.random() * 9000)}`;
    }

    try {
      student = await Student.create({
        name: name || prefix || 'Student',
        email: email || `${prefix || 'student'}@example.com`,
        enrollmentNumber,
        phone: '+1000000000',
        department: 'Computer Science',
        semester: 1,
        transport: 'none',
      });
    } catch (createError) {
      student = await Student.findOne({
        $or: [
          { email },
          { enrollmentNumber },
        ],
      });
    }
  }

  if (!student) {
    throw new HttpError(404, 'Student record not found for your account');
  }

  return student;
}

async function createLeave(payload, currentUser) {
  let studentId;

  if (currentUser.role === 'student') {
    let self = null;
    if (payload.student) {
      self = await Student.findById(payload.student);
    }
    if (!self) {
      self = await resolveStudentForUser(currentUser);
    }
    studentId = self._id;
  } else {
    if (!payload.student) {
      throw new HttpError(400, 'Student is required');
    }

    const exists = await Student.exists({ _id: payload.student });

    if (!exists) {
      throw new HttpError(404, 'Student not found');
    }

    studentId = payload.student;
  }

  const startDate = normalizeDate(payload.startDate);
  const endDate = payload.endDate ? normalizeDate(payload.endDate) : startDate;

  if (endDate.getTime() < startDate.getTime()) {
    throw new HttpError(400, 'End date must be on or after start date');
  }

  return Leave.create({
    student: studentId,
    reason: payload.reason,
    startDate,
    endDate,
    note: payload.note ? String(payload.note).trim() : '',
    status: 'pending',
  });
}

async function listLeaves(filters = {}, currentUser = null) {
  const filter = {};

  if (currentUser?.role === 'student') {
    const self = await resolveStudentForUser(currentUser).catch(() => null);

    if (!self) {
      return [];
    }

    filter.student = self._id;
  } else if (filters.student) {
    filter.student = filters.student;
  }

  if (filters.from) {
    filter.endDate = { $gte: normalizeDate(filters.from) };
  }

  if (filters.to) {
    filter.startDate = { $lte: normalizeDate(filters.to) };
  }

  if (filters.status) {
    filter.status = filters.status;
  }

  return Leave.find(filter)
    .populate('student', 'name enrollmentNumber email department semester')
    .populate('reviewedBy', 'name email role')
    .sort({ startDate: -1, createdAt: -1 });
}

async function reviewLeave(id, status, reviewerId) {
  const leave = await Leave.findById(id);

  if (!leave) {
    throw new HttpError(404, 'Leave not found');
  }

  if (leave.status !== 'pending') {
    throw new HttpError(400, 'Leave has already been reviewed');
  }

  leave.status = status;
  leave.reviewedBy = reviewerId;
  await leave.save();

  return leave.populate([
    { path: 'student', select: 'name enrollmentNumber email department semester' },
    { path: 'reviewedBy', select: 'name email role' },
  ]);
}

module.exports = {
  createLeave,
  listLeaves,
  reviewLeave,
};
