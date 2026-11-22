const express = require('express');
const enrollmentController = require('../controllers/enrollmentController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validation');
const {
  createEnrollmentValidation,
  updateEnrollmentValidation,
  listEnrollmentValidation,
  enrollmentIdValidation,
} = require('../middleware/enrollmentValidation');

const router = express.Router();

router.use(authenticate);

router.post('/sync', authorize('admin'), enrollmentController.syncEnrollments);

router
  .route('/')
  .post(authorize('admin'), createEnrollmentValidation, validate, enrollmentController.createEnrollment)
  .get(listEnrollmentValidation, validate, enrollmentController.listEnrollments);

router
  .route('/:id')
  .patch(authorize('admin'), enrollmentIdValidation, updateEnrollmentValidation, validate, enrollmentController.updateEnrollment)
  .delete(authorize('admin'), enrollmentIdValidation, validate, enrollmentController.deleteEnrollment);

module.exports = router;
