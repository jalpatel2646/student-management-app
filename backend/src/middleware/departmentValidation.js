const { body, param } = require('express-validator');

function nameRule(optional) {
  let chain = body('name');
  if (optional) chain = chain.optional();
  return chain
    .exists({ checkFalsy: true }).withMessage('Department name is required').bail()
    .isString().withMessage('Department name must be a string').bail()
    .trim()
    .isLength({ min: 2, max: 100 }).withMessage('Department name must be between 2 and 100 characters');
}

const createDepartmentValidation = [
  nameRule(false),
  body('description').optional().isString().withMessage('Description must be a string').bail().trim().isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),
  body().custom((value) => {
    if (!value || Object.keys(value).length === 0) throw new Error('At least one field is required');
    const forbidden = Object.keys(value).filter((field) => !['name', 'description'].includes(field));
    if (forbidden.length) throw new Error(`Fields cannot be set or modified: ${forbidden.join(', ')}`);
    return true;
  }),
];

const updateDepartmentValidation = [
  nameRule(true),
  body('description').optional().isString().withMessage('Description must be a string').bail().trim().isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),
  body().custom((value) => {
    const fields = Object.keys(value || {});
    if (fields.length === 0) throw new Error('At least one field is required');
    const forbidden = fields.filter((field) => !['name', 'description'].includes(field));
    if (forbidden.length) throw new Error(`Fields cannot be set or modified: ${forbidden.join(', ')}`);
    return true;
  }),
];

const departmentIdValidation = [param('id').isMongoId().withMessage('Department ID must be a valid MongoDB ObjectId')];

module.exports = { createDepartmentValidation, updateDepartmentValidation, departmentIdValidation };
