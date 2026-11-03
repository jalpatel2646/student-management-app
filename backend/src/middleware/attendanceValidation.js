const { body, query } = require('express-validator');

const STATUSES = ['present', 'absent', 'late'];

const markAttendanceValidation = [
  body('course')
    .exists({ checkFalsy: true }).withMessage('Course is required').bail()
    .isString().withMessage('Course must be a string').bail()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Course must be between 2 and 100 characters'),
  body('date')
    .exists({ checkFalsy: true }).withMessage('Date is required').bail()
    .isISO8601().withMessage('Date must be a valid ISO date').bail()
    .toDate(),
  body('records')
    .exists().withMessage('Attendance records are required').bail()
    .isArray({ min: 1 }).withMessage('Attendance records must be a non-empty array').bail(),
  body('records.*.student')
    .exists({ checkFalsy: true }).withMessage('Student is required').bail()
    .isMongoId().withMessage('Student ID must be a valid MongoDB ObjectId'),
  body('records.*.status')
    .optional()
    .isIn(STATUSES).withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
];

const listAttendanceValidation = [
  query('student')
    .optional()
    .isMongoId().withMessage('Student ID must be a valid MongoDB ObjectId'),
  query('course')
    .optional()
    .isString().withMessage('Course must be a string').bail()
    .trim()
    .isLength({ max: 100 }).withMessage('Course cannot exceed 100 characters'),
  query('date')
    .optional()
    .isISO8601().withMessage('Date must be a valid ISO date'),
];

const attendanceSummaryValidation = [
  query('student')
    .exists({ checkFalsy: true }).withMessage('Student ID is required').bail()
    .isMongoId().withMessage('Student ID must be a valid MongoDB ObjectId'),
];

module.exports = {
  markAttendanceValidation,
  listAttendanceValidation,
  attendanceSummaryValidation,
};
