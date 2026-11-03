const express = require('express');
const departmentController = require('../controllers/departmentController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validation');
const {
  createDepartmentValidation,
  updateDepartmentValidation,
  departmentIdValidation,
} = require('../middleware/departmentValidation');

const router = express.Router();

router.use(authenticate);

router
  .route('/')
  .get(departmentController.listDepartments)
  .post(authorize('admin'), createDepartmentValidation, validate, departmentController.createDepartment);

router
  .route('/:id')
  .get(departmentIdValidation, validate, departmentController.getDepartment)
  .patch(authorize('admin'), departmentIdValidation, updateDepartmentValidation, validate, departmentController.updateDepartment)
  .delete(authorize('admin'), departmentIdValidation, validate, departmentController.deleteDepartment);

module.exports = router;
