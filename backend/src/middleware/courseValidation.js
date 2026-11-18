const { body, param } = require('express-validator');

const WRITABLE = ['name', 'code', 'department', 'faculty', 'credits', 'semester', 'hasMarks'];

const createCourseValidation = [
  body('name').exists({ checkFalsy: true }).withMessage('Course name is required').bail().isString().withMessage('Course name must be a string').bail().trim().isLength({ min: 2, max: 100 }).withMessage('Course name must be between 2 and 100 characters'),
  body('code').exists({ checkFalsy: true }).withMessage('Course code is required').bail().isString().withMessage('Course code must be a string').bail().trim().isLength({ min: 2, max: 20 }).withMessage('Course code must be between 2 and 20 characters'),
  body('department').exists({ checkFalsy: true }).withMessage('Department is required').bail().isMongoId().withMessage('Department ID must be a valid MongoDB ObjectId'),
  body('faculty').optional({ values: 'falsy' }).isMongoId().withMessage('Faculty ID must be a valid MongoDB ObjectId'),
  body('credits').optional().isInt({ min: 1, max: 10 }).withMessage('Credits must be between 1 and 10').toInt(),
  body('semester').exists({ checkFalsy: true }).withMessage('Semester is required').bail().isInt({ min: 1, max: 12 }).withMessage('Semester must be between 1 and 12').toInt(),
  body('hasMarks').optional().isBoolean().withMessage('hasMarks must be a boolean').toBoolean(),
  body().custom((value) => {
    const fields = Object.keys(value || {});
    if (fields.length === 0) throw new Error('At least one field is required');
    const forbidden = fields.filter((field) => !WRITABLE.includes(field));
    if (forbidden.length) throw new Error(`Fields cannot be set or modified: ${forbidden.join(', ')}`);
    return true;
  }),
];

const updateCourseValidation = [
  body('name').optional().isString().withMessage('Course name must be a string').bail().trim().isLength({ min: 2, max: 100 }).withMessage('Course name must be between 2 and 100 characters'),
  body('code').optional().isString().withMessage('Course code must be a string').bail().trim().isLength({ min: 2, max: 20 }).withMessage('Course code must be between 2 and 20 characters'),
  body('department').optional().isMongoId().withMessage('Department ID must be a valid MongoDB ObjectId'),
  body('faculty').optional({ values: 'falsy' }).isMongoId().withMessage('Faculty ID must be a valid MongoDB ObjectId'),
  body('credits').optional().isInt({ min: 1, max: 10 }).withMessage('Credits must be between 1 and 10').toInt(),
  body('semester').optional().isInt({ min: 1, max: 12 }).withMessage('Semester must be between 1 and 12').toInt(),
  body('hasMarks').optional().isBoolean().withMessage('hasMarks must be a boolean').toBoolean(),
  body().custom((value) => {
    const fields = Object.keys(value || {});
    if (fields.length === 0) throw new Error('At least one field is required');
    const forbidden = fields.filter((field) => !WRITABLE.includes(field));
    if (forbidden.length) throw new Error(`Fields cannot be set or modified: ${forbidden.join(', ')}`);
    return true;
  }),
];

const courseIdValidation = [param('id').isMongoId().withMessage('Course ID must be a valid MongoDB ObjectId')];

module.exports = { createCourseValidation, updateCourseValidation, courseIdValidation };
