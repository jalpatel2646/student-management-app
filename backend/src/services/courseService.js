const Course = require('../models/Course');
const Department = require('../models/Department');
const Faculty = require('../models/Faculty');
const HttpError = require('../utils/HttpError');

async function listCourses() {
  return Course.find()
    .populate('department', 'name')
    .populate('faculty', 'name email')
    .sort({ code: 1 });
}

async function getCourseById(id) {
  const course = await Course.findById(id)
    .populate('department', 'name')
    .populate('faculty', 'name email');
  if (!course) throw new HttpError(404, 'Course not found');
  return course;
}

async function assertDepartmentExists(id) {
  const department = await Department.findById(id);
  if (!department) throw new HttpError(404, 'Department not found');
}

async function assertFacultyExists(id) {
  const faculty = await Faculty.findById(id);
  if (!faculty) throw new HttpError(404, 'Faculty not found');
}

async function createCourse(payload) {
  await assertDepartmentExists(payload.department);
  if (payload.faculty) await assertFacultyExists(payload.faculty);
  return Course.create({
    name: String(payload.name).trim(),
    code: String(payload.code).trim().toUpperCase(),
    department: payload.department,
    faculty: payload.faculty || null,
    credits: payload.credits !== undefined ? Number(payload.credits) : 3,
    semester: Number(payload.semester),
    hasMarks: payload.hasMarks !== undefined ? Boolean(payload.hasMarks) : true,
  });
}

async function updateCourse(id, payload) {
  const course = await Course.findById(id);
  if (!course) throw new HttpError(404, 'Course not found');
  if (payload.department !== undefined) await assertDepartmentExists(payload.department);
  if (payload.faculty !== undefined && payload.faculty) await assertFacultyExists(payload.faculty);
  if (payload.name !== undefined) course.name = String(payload.name).trim();
  if (payload.code !== undefined) course.code = String(payload.code).trim().toUpperCase();
  if (payload.department !== undefined) course.department = payload.department;
  if (payload.faculty !== undefined) course.faculty = payload.faculty || null;
  if (payload.credits !== undefined) course.credits = Number(payload.credits);
  if (payload.semester !== undefined) course.semester = Number(payload.semester);
  if (payload.hasMarks !== undefined) course.hasMarks = Boolean(payload.hasMarks);
  await course.save();
  return course.populate(['department', 'faculty']);
}

async function deleteCourse(id) {
  const course = await Course.findByIdAndDelete(id);
  if (!course) throw new HttpError(404, 'Course not found');
  return course;
}

module.exports = { listCourses, getCourseById, createCourse, updateCourse, deleteCourse };
