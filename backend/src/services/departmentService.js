const Department = require('../models/Department');
const HttpError = require('../utils/HttpError');

async function listDepartments() {
  return Department.find().sort({ name: 1 });
}

async function getDepartmentById(id) {
  const department = await Department.findById(id);
  if (!department) throw new HttpError(404, 'Department not found');
  return department;
}

async function createDepartment(payload) {
  return Department.create({
    name: String(payload.name).trim(),
    description: payload.description ? String(payload.description).trim() : '',
  });
}

async function updateDepartment(id, payload) {
  const department = await getDepartmentById(id);
  if (payload.name !== undefined) department.name = String(payload.name).trim();
  if (payload.description !== undefined) department.description = String(payload.description).trim();
  await department.save();
  return department;
}

async function deleteDepartment(id) {
  const department = await Department.findByIdAndDelete(id);
  if (!department) throw new HttpError(404, 'Department not found');
  return department;
}

module.exports = { listDepartments, getDepartmentById, createDepartment, updateDepartment, deleteDepartment };
