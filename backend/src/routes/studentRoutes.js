const express = require('express');
const studentController = require('../controllers/studentController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validation');
const {
  listStudentsValidation,
  studentIdValidation,
  createStudentValidation,
  updateStudentValidation,
} = require('../middleware/studentValidation');

const router = express.Router();

router.use(authenticate);

router
  .route('/')
  .post(authorize('admin'), createStudentValidation, validate, studentController.createStudent)
  .get(listStudentsValidation, validate, studentController.listStudents);

router
  .route('/:id')
  .get(studentIdValidation, validate, studentController.getStudentById)
  .patch(authorize('admin'), studentIdValidation, updateStudentValidation, validate, studentController.updateStudent)
  .delete(authorize('admin'), studentIdValidation, validate, studentController.deleteStudent);

module.exports = router;
