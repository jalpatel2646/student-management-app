const Faculty = require('../models/Faculty');
const Department = require('../models/Department');
const HttpError = require('../utils/HttpError');

async function listFaculty() {
  return Faculty.find().populate('department', 'name').sort({ name: 1 });
}

async function getFacultyById(id) {
  const faculty = await Faculty.findById(id).populate('department', 'name');
  if (!faculty) throw new HttpError(404, 'Faculty not found');
  return faculty;
}

async function assertDepartmentExists(id) {
  const department = await Department.findById(id);
  if (!department) throw new HttpError(404, 'Department not found');
}

async function createFaculty(payload) {
  await assertDepartmentExists(payload.department);
  return Faculty.create({
    name: String(payload.name).trim(),
    email: String(payload.email).trim().toLowerCase(),
    department: payload.department,
    designation: payload.designation ? String(payload.designation).trim() : '',
    phone: payload.phone ? String(payload.phone).trim() : '',
  });
}

async function updateFaculty(id, payload) {
  const faculty = await Faculty.findById(id);
  if (!faculty) throw new HttpError(404, 'Faculty not found');
  if (payload.department !== undefined) await assertDepartmentExists(payload.department);
  if (payload.name !== undefined) faculty.name = String(payload.name).trim();
  if (payload.email !== undefined) faculty.email = String(payload.email).trim().toLowerCase();
  if (payload.department !== undefined) faculty.department = payload.department;
  if (payload.designation !== undefined) faculty.designation = String(payload.designation).trim();
  if (payload.phone !== undefined) faculty.phone = String(payload.phone).trim();
  await faculty.save();
  return faculty.populate('department', 'name');
}

async function deleteFaculty(id) {
  const faculty = await Faculty.findByIdAndDelete(id);
  if (!faculty) throw new HttpError(404, 'Faculty not found');
  return faculty;
}

module.exports = { listFaculty, getFacultyById, createFaculty, updateFaculty, deleteFaculty };
