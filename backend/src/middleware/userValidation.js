const { body } = require('express-validator');

const nameRules = body('name')
  .exists({ checkFalsy: true }).withMessage('Name is required').bail()
  .isString().withMessage('Name must be a string').bail()
  .trim()
  .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters');

const emailRules = body('email')
  .exists({ checkFalsy: true }).withMessage('Email is required').bail()
  .isString().withMessage('Email must be a string').bail()
  .trim()
  .toLowerCase()
  .isEmail().withMessage('Email must be a valid email address').bail()
  .isLength({ max: 254 }).withMessage('Email cannot exceed 254 characters');

const passwordRules = body('password')
  .exists({ checkFalsy: true }).withMessage('Password is required').bail()
  .isString().withMessage('Password must be a string').bail()
  .isLength({ min: 6 }).withMessage('Password must be at least 6 characters').bail()
  .custom((value) => Buffer.byteLength(value, 'utf8') <= 72).withMessage('Password cannot exceed 72 bytes');

const roleRules = body('role')
  .optional()
  .isIn(['student', 'faculty', 'admin']).withMessage('Role must be student, faculty, or admin');

const createUserValidation = [nameRules, emailRules, passwordRules, roleRules];

module.exports = { createUserValidation };
