const { body, query, param } = require('express-validator');

const createResultValidation = [
  body('student').exists({ checkFalsy: true }).withMessage('Student is required').bail().isMongoId().withMessage('Student ID must be a valid MongoDB ObjectId'),
  body('course').exists({ checkFalsy: true }).withMessage('Course is required').bail().isMongoId().withMessage('Course ID must be a valid MongoDB ObjectId'),
  body('marks').exists().withMessage('Marks are required').bail().isFloat({ min: 0, max: 100 }).withMessage('Marks must be between 0 and 100').toFloat(),
  body('remarks').optional().isString().withMessage('Remarks must be a string').bail().trim().isLength({ max: 200 }).withMessage('Remarks cannot exceed 200 characters'),
];

const updateResultValidation = [
  param('id').isMongoId().withMessage('Result ID must be a valid MongoDB ObjectId'),
  body('marks').optional().isFloat({ min: 0, max: 100 }).withMessage('Marks must be between 0 and 100').toFloat(),
  body('remarks').optional().isString().withMessage('Remarks must be a string').bail().trim().isLength({ max: 200 }).withMessage('Remarks cannot exceed 200 characters'),
  body().custom((value) => {
    const fields = Object.keys(value || {});
    if (fields.length === 0) throw new Error('At least one field is required');
    const forbidden = fields.filter((field) => !['marks', 'remarks'].includes(field));
    if (forbidden.length) throw new Error(`Fields cannot be set or modified: ${forbidden.join(', ')}`);
    return true;
  }),
];

const listResultValidation = [
  query('student').optional().isMongoId().withMessage('Student ID must be a valid MongoDB ObjectId'),
  query('course').optional().isMongoId().withMessage('Course ID must be a valid MongoDB ObjectId'),
];

const resultIdValidation = [
  param('id').isMongoId().withMessage('Result ID must be a valid MongoDB ObjectId'),
];

const transcriptValidation = [
  query('student').exists({ checkFalsy: true }).withMessage('Student ID is required').bail().isMongoId().withMessage('Student ID must be a valid MongoDB ObjectId'),
];

module.exports = { createResultValidation, updateResultValidation, listResultValidation, transcriptValidation, resultIdValidation };
