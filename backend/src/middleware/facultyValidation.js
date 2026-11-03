const { body, param } = require('express-validator');

function nameRule(optional) {
  let chain = body('name');
  if (optional) chain = chain.optional();
  return chain
    .exists({ checkFalsy: true }).withMessage('Faculty name is required').bail()
    .isString().withMessage('Faculty name must be a string').bail()
    .trim()
    .isLength({ min: 2, max: 100 }).withMessage('Faculty name must be between 2 and 100 characters');
}

function emailRule(optional) {
  let chain = body('email');
  if (optional) chain = chain.optional();
  return chain
    .exists({ checkFalsy: true }).withMessage('Faculty email is required').bail()
    .isString().withMessage('Faculty email must be a string').bail()
    .trim()
    .toLowerCase()
    .isEmail().withMessage('Faculty email must be a valid email address').bail()
    .isLength({ max: 254 }).withMessage('Email cannot exceed 254 characters');
}

const WRITABLE = ['name', 'email', 'department', 'designation', 'phone'];

const createFacultyValidation = [
  nameRule(false),
  emailRule(false),
  body('department').exists({ checkFalsy: true }).withMessage('Department is required').bail().isMongoId().withMessage('Department ID must be a valid MongoDB ObjectId'),
  body('designation').optional().isString().withMessage('Designation must be a string').bail().trim().isLength({ max: 100 }).withMessage('Designation cannot exceed 100 characters'),
  body('phone').optional().isString().withMessage('Phone must be a string').bail().trim().isLength({ max: 20 }).withMessage('Phone cannot exceed 20 characters'),
  body().custom((value) => {
    const fields = Object.keys(value || {});
    if (fields.length === 0) throw new Error('At least one field is required');
    const forbidden = fields.filter((field) => !WRITABLE.includes(field));
    if (forbidden.length) throw new Error(`Fields cannot be set or modified: ${forbidden.join(', ')}`);
    return true;
  }),
];

const updateFacultyValidation = [
  nameRule(true),
  emailRule(true),
  body('department').optional().isMongoId().withMessage('Department ID must be a valid MongoDB ObjectId'),
  body('designation').optional().isString().withMessage('Designation must be a string').bail().trim().isLength({ max: 100 }).withMessage('Designation cannot exceed 100 characters'),
  body('phone').optional().isString().withMessage('Phone must be a string').bail().trim().isLength({ max: 20 }).withMessage('Phone cannot exceed 20 characters'),
  body().custom((value) => {
    const fields = Object.keys(value || {});
    if (fields.length === 0) throw new Error('At least one field is required');
    const forbidden = fields.filter((field) => !WRITABLE.includes(field));
    if (forbidden.length) throw new Error(`Fields cannot be set or modified: ${forbidden.join(', ')}`);
    return true;
  }),
];

const facultyIdValidation = [param('id').isMongoId().withMessage('Faculty ID must be a valid MongoDB ObjectId')];

module.exports = { createFacultyValidation, updateFacultyValidation, facultyIdValidation };
