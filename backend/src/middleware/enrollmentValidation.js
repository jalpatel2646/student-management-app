const { body, query, param } = require('express-validator');

const STATUSES = ['enrolled', 'completed', 'dropped'];

const createEnrollmentValidation = [
  body('student').exists({ checkFalsy: true }).withMessage('Student is required').bail().isMongoId().withMessage('Student ID must be a valid MongoDB ObjectId'),
  body('course').exists({ checkFalsy: true }).withMessage('Course is required').bail().isMongoId().withMessage('Course ID must be a valid MongoDB ObjectId'),
  body('faculty').optional().isMongoId().withMessage('Faculty ID must be a valid MongoDB ObjectId'),
  body('status').optional().isIn(STATUSES).withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
];

const updateEnrollmentValidation = [
  param('id').isMongoId().withMessage('Enrollment ID must be a valid MongoDB ObjectId'),
  body('faculty').optional().isMongoId().withMessage('Faculty ID must be a valid MongoDB ObjectId'),
  body('status').optional().isIn(STATUSES).withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
  body().custom((value) => {
    const fields = Object.keys(value || {});
    if (fields.length === 0) throw new Error('At least one field is required');
    const forbidden = fields.filter((field) => !['faculty', 'status'].includes(field));
    if (forbidden.length) throw new Error(`Fields cannot be set or modified: ${forbidden.join(', ')}`);
    return true;
  }),
];

const listEnrollmentValidation = [
  query('student').optional().isMongoId().withMessage('Student ID must be a valid MongoDB ObjectId'),
  query('course').optional().isMongoId().withMessage('Course ID must be a valid MongoDB ObjectId'),
  query('faculty').optional().isMongoId().withMessage('Faculty ID must be a valid MongoDB ObjectId'),
  query('status').optional().isIn(STATUSES).withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
];

const enrollmentIdValidation = [
  param('id').isMongoId().withMessage('Enrollment ID must be a valid MongoDB ObjectId'),
];

module.exports = {
  createEnrollmentValidation,
  updateEnrollmentValidation,
  listEnrollmentValidation,
  enrollmentIdValidation,
};
