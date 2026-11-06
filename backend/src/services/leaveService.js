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

async function resolveStudentForUser(user) {
  const student = await Student.findOne({ email: user.email });

  if (!student) {
    throw new HttpError(404, 'Student record not found for your account');
  }

  return student;
}

async function createLeave(payload, currentUser) {
  let studentId;

  if (currentUser.role === 'student') {
    const self = await resolveStudentForUser(currentUser);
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
    const self = await Student.findOne({ email: currentUser.email }).select('_id');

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
