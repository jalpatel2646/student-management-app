const express = require('express');
const facultyController = require('../controllers/facultyController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validation');
const {
  createFacultyValidation,
  updateFacultyValidation,
  facultyIdValidation,
} = require('../middleware/facultyValidation');

const router = express.Router();

router.use(authenticate);

router
  .route('/')
  .get(facultyController.listFaculty)
  .post(authorize('admin'), createFacultyValidation, validate, facultyController.createFaculty);

router
  .route('/:id')
  .get(facultyIdValidation, validate, facultyController.getFaculty)
  .patch(authorize('admin'), facultyIdValidation, updateFacultyValidation, validate, facultyController.updateFaculty)
  .delete(authorize('admin'), facultyIdValidation, validate, facultyController.deleteFaculty);

module.exports = router;
