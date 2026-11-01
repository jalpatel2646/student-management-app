const express = require('express');
const studentController = require('../controllers/studentController');
const authenticate = require('../middleware/auth');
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
  .post(createStudentValidation, validate, studentController.createStudent)
  .get(listStudentsValidation, validate, studentController.listStudents);

router
  .route('/:id')
  .get(studentIdValidation, validate, studentController.getStudentById)
  .patch(studentIdValidation, updateStudentValidation, validate, studentController.updateStudent)
  .delete(studentIdValidation, validate, studentController.deleteStudent);

module.exports = router;
