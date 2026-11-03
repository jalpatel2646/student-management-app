const express = require('express');
const courseController = require('../controllers/courseController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validation');
const {
  createCourseValidation,
  updateCourseValidation,
  courseIdValidation,
} = require('../middleware/courseValidation');

const router = express.Router();

router.use(authenticate);

router
  .route('/')
  .get(courseController.listCourses)
  .post(authorize('admin'), createCourseValidation, validate, courseController.createCourse);

router
  .route('/:id')
  .get(courseIdValidation, validate, courseController.getCourse)
  .patch(authorize('admin'), courseIdValidation, updateCourseValidation, validate, courseController.updateCourse)
  .delete(authorize('admin'), courseIdValidation, validate, courseController.deleteCourse);

module.exports = router;
