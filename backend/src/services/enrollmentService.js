const Enrollment = require('../models/Enrollment');
const Student = require('../models/Student');
const Course = require('../models/Course');
const Faculty = require('../models/Faculty');
const HttpError = require('../utils/HttpError');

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

async function assertFacultyExists(id) {
  const faculty = await Faculty.findById(id);
  if (!faculty) throw new HttpError(404, 'Faculty not found');
  return faculty;
}

async function createEnrollment({ student, course, faculty, status, enrolledBy }) {
  await assertStudentExists(student);
  const courseDoc = await assertCourseExists(course);
  const facultyId = faculty || courseDoc.faculty || null;
  if (facultyId) await assertFacultyExists(facultyId);

  return Enrollment.create({
    student,
    course,
    faculty: facultyId,
    status: status || 'enrolled',
    enrolledBy,
  });
}

async function listEnrollments(filters = {}, currentUser = null) {
  const filter = {};

  if (currentUser?.role === 'student') {
    const ownStudents = await Student.find({ email: currentUser.email }).select('_id');
    const ownStudentIds = ownStudents.map((item) => item._id);
    if (ownStudentIds.length === 0) return [];
    filter.student = ownStudentIds.length === 1 ? ownStudentIds[0] : { $in: ownStudentIds };
  } else {
    if (filters.student) filter.student = filters.student;
    if (filters.course) filter.course = filters.course;
    if (filters.faculty) filter.faculty = filters.faculty;
    if (filters.status) filter.status = filters.status;
  }

  return Enrollment.find(filter)
    .populate('student', 'name enrollmentNumber department semester')
    .populate('course', 'name code credits semester')
    .populate('faculty', 'name email')
    .populate('enrolledBy', 'name email role')
    .sort({ createdAt: -1 });
}

async function updateEnrollment(id, payload) {
  const enrollment = await Enrollment.findById(id);
  if (!enrollment) throw new HttpError(404, 'Enrollment not found');
  if (payload.faculty !== undefined) {
    if (payload.faculty) await assertFacultyExists(payload.faculty);
    enrollment.faculty = payload.faculty || null;
  }
  if (payload.status !== undefined) enrollment.status = payload.status;
  await enrollment.save();
  return enrollment.populate(['student', 'course', 'faculty', 'enrolledBy']);
}

async function deleteEnrollment(id) {
  const enrollment = await Enrollment.findByIdAndDelete(id);
  if (!enrollment) throw new HttpError(404, 'Enrollment not found');
  return enrollment;
}

module.exports = { createEnrollment, listEnrollments, updateEnrollment, deleteEnrollment };
