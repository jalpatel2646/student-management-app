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
  .isLength({ min: 6 }).withMessage('Password must be at least 6 characters').bail()
  .custom(withinBcryptLimit).withMessage('Password cannot exceed 72 bytes');

const loginPasswordRules = body('password')
  .exists({ checkFalsy: true }).withMessage('Password is required').bail()
  .isString().withMessage('Password must be a string').bail()
  .custom(withinBcryptLimit).withMessage('Password cannot exceed 72 bytes');

const registerValidation = [nameRules, emailRules, registrationPasswordRules];
const loginValidation = [emailRules, loginPasswordRules];

const updateProfileValidation = [
  body('name').optional().isString().withMessage('Name must be a string').bail().trim().isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
  body('email').optional().isString().withMessage('Email must be a string').bail().trim().toLowerCase().isEmail().withMessage('Email must be a valid email address').bail().isLength({ max: 254 }).withMessage('Email cannot exceed 254 characters'),
  body('avatar').optional().isString().withMessage('Avatar must be a string').bail().isLength({ max: 2000000 }).withMessage('Avatar image is too large'),
  body().custom((value) => {
    const fields = Object.keys(value || {});
    if (fields.length === 0) throw new Error('At least one field is required');
    const forbidden = fields.filter((field) => !['name', 'email', 'avatar'].includes(field));
    if (forbidden.length) throw new Error(`Fields cannot be set or modified: ${forbidden.join(', ')}`);
    return true;
  }),
];

const changePasswordValidation = [
  body('currentPassword').exists({ checkFalsy: true }).withMessage('Current password is required').bail().isString().withMessage('Current password must be a string').bail(),
  body('newPassword').exists({ checkFalsy: true }).withMessage('New password is required').bail().isString().withMessage('New password must be a string').bail().isLength({ min: 6 }).withMessage('New password must be at least 6 characters').bail().custom(withinBcryptLimit).withMessage('New password cannot exceed 72 bytes'),
];

module.exports = {
  registerValidation,
  loginValidation,
  updateProfileValidation,
  changePasswordValidation,
};
