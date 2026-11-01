const { body } = require('express-validator');

function withinBcryptLimit(value) {
  return Buffer.byteLength(value, 'utf8') <= 72;
}

const nameRules = body('name')
  .exists({ checkFalsy: true }).withMessage('Name is required').bail()
  .isString().withMessage('Name must be a string').bail()
  .trim()
  .isLength({ min: 2, max: 100 })
  .withMessage('Name must be between 2 and 100 characters');

const emailRules = body('email')
  .exists({ checkFalsy: true }).withMessage('Email is required').bail()
  .isString().withMessage('Email must be a string').bail()
  .trim()
  .toLowerCase()
  .isEmail().withMessage('Email must be a valid email address').bail()
  .isLength({ max: 254 }).withMessage('Email cannot exceed 254 characters');

const registrationPasswordRules = body('password')
  .exists({ checkFalsy: true }).withMessage('Password is required').bail()
  .isString().withMessage('Password must be a string').bail()
  .isLength({ min: 8 }).withMessage('Password must be at least 8 characters').bail()
  .custom(withinBcryptLimit).withMessage('Password cannot exceed 72 bytes');

const loginPasswordRules = body('password')
  .exists({ checkFalsy: true }).withMessage('Password is required').bail()
  .isString().withMessage('Password must be a string').bail()
  .custom(withinBcryptLimit).withMessage('Password cannot exceed 72 bytes');

const registerValidation = [nameRules, emailRules, registrationPasswordRules];
const loginValidation = [emailRules, loginPasswordRules];

module.exports = {
  registerValidation,
  loginValidation,
};
