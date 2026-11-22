const Student = require('../models/Student');
const HttpError = require('../utils/HttpError');
const { STUDENT_WRITABLE_FIELDS } = require('../utils/studentFields');

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildStudentFilter(filters = {}) {
  const filter = {};
  const search = typeof filters.search === 'string' ? filters.search.trim() : '';

  if (search) {
    const pattern = new RegExp(escapeRegExp(search), 'i');
    filter.$or = [
      { name: pattern },
      { enrollmentNumber: pattern },
    ];
  }

  const department = typeof filters.department === 'string'
    ? filters.department.trim()
    : '';

  if (department) {
    filter.department = new RegExp(escapeRegExp(department), 'i');
  }

  if (filters.semester !== undefined && filters.semester !== '') {
    const semester = Number(filters.semester);

    if (Number.isInteger(semester)) {
      filter.semester = semester;
    }
  }

  return filter;
}

function normalizeStudentPayload(payload) {
  const normalized = {};

  for (const field of STUDENT_WRITABLE_FIELDS) {
    if (payload[field] === undefined) {
      continue;
    }

    if (field === 'semester') {
      normalized[field] = payload[field];
    } else {
      normalized[field] = String(payload[field]).trim();
    }
  }

  if (normalized.enrollmentNumber !== undefined) {
    normalized.enrollmentNumber = normalized.enrollmentNumber.toUpperCase();
  }

  if (normalized.email !== undefined) {
    normalized.email = normalized.email.toLowerCase();
  }

  return normalized;
}

async function createStudent(payload) {
  return Student.create(normalizeStudentPayload(payload));
}

async function listStudents(filters, currentUser = null) {
  const filter = buildStudentFilter(filters);

  if (currentUser?.role === 'student') {
    const email = String(currentUser.email || '').toLowerCase();
    const prefix = email.split('@')[0];
    filter.$or = [
      { email },
      { email: `${prefix}@gmail.com` },
      { email: `${prefix}@example.com` },
      { enrollmentNumber: prefix.toUpperCase() },
    ];
    delete filter.department;
    delete filter.semester;
  }

  return Student.find(filter).sort({ createdAt: -1, _id: -1 });
}

async function getStudentById(id, currentUser = null) {
  const student = await Student.findById(id);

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
      throw new HttpError(403, 'You do not have permission to view this student');
    }
  }

  return student;
}

async function updateStudent(id, payload) {
  const updates = normalizeStudentPayload(payload);

  if (Object.keys(updates).length === 0) {
    throw new HttpError(400, 'At least one field is required');
  }

  const student = await getStudentById(id);
  Object.assign(student, updates);
  await student.save();

  return student;
}

async function deleteStudent(id) {
  const student = await Student.findByIdAndDelete(id);

  if (!student) {
    throw new HttpError(404, 'Student not found');
  }

  return student;
}

module.exports = {
  createStudent,
  listStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
};
