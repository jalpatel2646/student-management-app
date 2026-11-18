const { body, param, query } = require('express-validator');
const { LEAVE_REASONS, LEAVE_STATUSES } = require('../models/Leave');

const WRITABLE = ['student', 'reason', 'startDate', 'endDate', 'note'];

function bodyFieldsRule({ requireOneField }) {
  return body().custom((value) => {
    const fields = Object.keys(value || {});

    if (requireOneField && fields.length === 0) {
      throw new Error('At least one field is required');
    }

    const forbiddenFields = fields.filter((field) => !WRITABLE.includes(field));

    if (forbiddenFields.length > 0) {
      throw new Error(`Fields cannot be set or modified: ${forbiddenFields.join(', ')}`);
    }

    return true;
  });
}

const listLeavesValidation = [
  query('from')
    .optional()
    .isISO8601().withMessage('From must be a valid ISO date'),
  query('to')
    .optional()
    .isISO8601().withMessage('To must be a valid ISO date'),
  query('status')
    .optional()
    .isIn(LEAVE_STATUSES).withMessage(`Status must be one of: ${LEAVE_STATUSES.join(', ')}`),
  query('student')
    .optional()
    .isMongoId().withMessage('Student ID must be a valid MongoDB ObjectId'),
];

const leaveIdValidation = [
  param('id')
    .isMongoId().withMessage('Leave ID must be a valid MongoDB ObjectId'),
];

const createLeaveValidation = [
  body('student')
    .optional()
    .isMongoId().withMessage('Student ID must be a valid MongoDB ObjectId'),
  body('reason')
    .exists({ checkFalsy: true }).withMessage('Reason is required').bail()
    .isIn(LEAVE_REASONS).withMessage(`Reason must be one of: ${LEAVE_REASONS.join(', ')}`),
  body('startDate')
    .exists({ checkFalsy: true }).withMessage('Start date is required').bail()
    .isISO8601().withMessage('Start date must be a valid ISO date').bail()
    .custom((value) => {
      const parsed = new Date(value);

      if (Number.isNaN(parsed.getTime())) {
        throw new Error('Start date must be a valid ISO date');
      }

      const startUtc = Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate());
      const now = new Date();
      const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());

      if (startUtc < todayUtc) {
        throw new Error('Leave cannot be applied for past dates');
      }

      return true;
    }),
  body('endDate')
    .optional({ values: 'falsy' })
    .isISO8601().withMessage('End date must be a valid ISO date'),
  body('note')
    .optional({ values: 'falsy' })
    .isString().withMessage('Note must be a string').bail()
    .trim()
    .isLength({ max: 500 }).withMessage('Note cannot exceed 500 characters'),
  bodyFieldsRule({ requireOneField: false }),
];

const reviewLeaveValidation = [
  body('status')
    .exists({ checkFalsy: true }).withMessage('Status is required').bail()
    .isIn(['approved', 'rejected']).withMessage('Status must be approved or rejected'),
  body().custom((value) => {
    const fields = Object.keys(value || {});
    const forbiddenFields = fields.filter((field) => field !== 'status');

    if (forbiddenFields.length > 0) {
      throw new Error(`Fields cannot be set or modified: ${forbiddenFields.join(', ')}`);
    }

    return true;
  }),
];

module.exports = {
  listLeavesValidation,
  leaveIdValidation,
  createLeaveValidation,
  reviewLeaveValidation,
};
