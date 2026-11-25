const { body, param, query } = require('express-validator');
const { STUDENT_WRITABLE_FIELDS } = require('../utils/studentFields');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ENROLLMENT_NUMBER_PATTERN = /^[A-Z0-9][A-Z0-9/_-]{2,29}$/;
const PHONE_PATTERN = /^\+?[0-9]{7,15}$/;

function nameRule(optional) {
  let chain = body('name');

  if (optional) {
    chain = chain.optional();
  }

  return chain
    .exists({ checkFalsy: true }).withMessage('Name is required').bail()
    .isString().withMessage('Name must be a string').bail()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters');
}

function enrollmentNumberRule(optional) {
  let chain = body('enrollmentNumber');

  if (optional) {
    chain = chain.optional();
  }

  return chain
    .exists({ checkFalsy: true }).withMessage('Enrollment number is required').bail()
    .isString().withMessage('Enrollment number must be a string').bail()
    .trim()
    .toUpperCase()
    .isLength({ min: 3, max: 30 })
    .withMessage('Enrollment number must be between 3 and 30 characters').bail()
    .matches(ENROLLMENT_NUMBER_PATTERN)
    .withMessage('Enrollment number contains invalid characters');
}

function emailRule(optional) {
  let chain = body('email');

  if (optional) {
    chain = chain.optional();
  }

  return chain
    .exists({ checkFalsy: true }).withMessage('Email is required').bail()
    .isString().withMessage('Email must be a string').bail()
    .trim()
    .toLowerCase()
    .isEmail().withMessage('Email must be a valid email address').bail()
    .isLength({ max: 254 }).withMessage('Email cannot exceed 254 characters');
}

function phoneRule(optional) {
  let chain = body('phone');

  if (optional) {
    chain = chain.optional();
  }

  return chain
    .exists({ checkFalsy: true }).withMessage('Phone number is required').bail()
    .isString().withMessage('Phone number must be a string').bail()
    .trim()
    .matches(PHONE_PATTERN)
    .withMessage('Phone number must contain 7 to 15 digits with an optional leading +');
}

function parentPhoneRule() {
  return body('parentPhone')
    .optional({ checkFalsy: true })
    .isString().withMessage('Parent phone number must be a string').bail()
    .trim()
    .matches(PHONE_PATTERN)
    .withMessage('Parent phone number must contain 7 to 15 digits with an optional leading +');
}

function departmentRule(optional) {
  let chain = body('department');

  if (optional) {
    chain = chain.optional();
  }

  return chain
    .exists({ checkFalsy: true }).withMessage('Department is required').bail()
    .isString().withMessage('Department must be a string').bail()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Department must be between 2 and 100 characters');
}

function semesterRule(optional) {
  let chain = body('semester');

  if (optional) {
    chain = chain.optional();
  }

  return chain
    .exists({ checkFalsy: true }).withMessage('Semester is required').bail()
    .isInt({ min: 1, max: 12 })
    .withMessage('Semester must be an integer between 1 and 12')
    .toInt();
}

function transportRule(optional) {
  let chain = body('transport');

  if (optional) {
    chain = chain.optional();
  }

  return chain
    .exists({ checkFalsy: true }).withMessage('Transport is required').bail()
    .isIn(['bus', 'none'])
    .withMessage('Transport must be either bus or none');
}

function bodyFieldsRule({ requireOneField }) {
  return body().custom((value) => {
    const fields = Object.keys(value || {});

    if (requireOneField && fields.length === 0) {
      throw new Error('At least one field is required');
    }

    const forbiddenFields = fields.filter(
      (field) => !STUDENT_WRITABLE_FIELDS.includes(field),
    );

    if (forbiddenFields.length > 0) {
      throw new Error(`Fields cannot be set or modified: ${forbiddenFields.join(', ')}`);
    }

    return true;
  });
}

const listStudentsValidation = [
  query('search')
    .optional()
    .isString()
    .withMessage('Search must be a string')
    .bail()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search cannot exceed 100 characters'),
  query('department')
    .optional()
    .isString()
    .withMessage('Department must be a string')
    .bail()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Department cannot exceed 100 characters'),
  query('semester')
    .optional()
    .isInt({ min: 1, max: 12 })
    .withMessage('Semester must be an integer between 1 and 12')
    .toInt(),
];

const studentIdValidation = [
  param('id')
    .isMongoId()
    .withMessage('Student ID must be a valid MongoDB ObjectId'),
];

const createStudentValidation = [
  nameRule(false),
  enrollmentNumberRule(false),
  emailRule(false),
  phoneRule(false),
  parentPhoneRule(),
  departmentRule(false),
  semesterRule(false),
  transportRule(false),
  bodyFieldsRule({ requireOneField: false }),
];

const updateStudentValidation = [
  nameRule(true),
  enrollmentNumberRule(true),
  emailRule(true),
  phoneRule(true),
  parentPhoneRule(),
  departmentRule(true),
  semesterRule(true),
  transportRule(true),
  bodyFieldsRule({ requireOneField: true }),
];

module.exports = {
  listStudentsValidation,
  studentIdValidation,
  createStudentValidation,
  updateStudentValidation,
};
