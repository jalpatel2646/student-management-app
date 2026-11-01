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

async function listStudents(filters) {
  return Student.find(buildStudentFilter(filters)).sort({ createdAt: -1, _id: -1 });
}

async function getStudentById(id) {
  const student = await Student.findById(id);

  if (!student) {
    throw new HttpError(404, 'Student not found');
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
