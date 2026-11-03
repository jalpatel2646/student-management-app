const departmentService = require('../services/departmentService');

async function listDepartments(req, res, next) {
  try {
    const departments = await departmentService.listDepartments();
    res.status(200).json({ success: true, message: 'Departments retrieved', data: { departments: departments.map((d) => d.toJSON()) }, meta: { count: departments.length } });
  } catch (error) { next(error); }
}

async function getDepartment(req, res, next) {
  try {
    const department = await departmentService.getDepartmentById(req.params.id);
    res.status(200).json({ success: true, message: 'Department retrieved', data: { department: department.toJSON() }, meta: {} });
  } catch (error) { next(error); }
}

async function createDepartment(req, res, next) {
  try {
    const department = await departmentService.createDepartment(req.body);
    res.status(201).json({ success: true, message: 'Department created', data: { department: department.toJSON() }, meta: {} });
  } catch (error) { next(error); }
}

async function updateDepartment(req, res, next) {
  try {
    const department = await departmentService.updateDepartment(req.params.id, req.body);
    res.status(200).json({ success: true, message: 'Department updated', data: { department: department.toJSON() }, meta: {} });
  } catch (error) { next(error); }
}

async function deleteDepartment(req, res, next) {
  try {
    await departmentService.deleteDepartment(req.params.id);
    res.status(200).json({ success: true, message: 'Department deleted', data: { id: req.params.id }, meta: {} });
  } catch (error) { next(error); }
}

module.exports = { listDepartments, getDepartment, createDepartment, updateDepartment, deleteDepartment };
