const { body, param, query } = require('express-validator');
const { EVENT_CATEGORIES } = require('../models/Event');

const WRITABLE = ['title', 'description', 'category', 'startDate', 'endDate', 'startTime', 'endTime'];
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

function timeRule(field, optional) {
  let chain = body(field);

  if (optional) {
    chain = chain.optional({ values: 'falsy' });
  }

  return chain
    .isString().withMessage(`${field} must be a string`).bail()
    .trim()
    .custom((value) => value === '' || TIME_PATTERN.test(value))
    .withMessage(`${field} must use HH:MM format`);
}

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

const listEventsValidation = [
  query('from')
    .optional()
    .isISO8601().withMessage('From must be a valid ISO date'),
  query('to')
    .optional()
    .isISO8601().withMessage('To must be a valid ISO date'),
  query('category')
    .optional()
    .isIn(EVENT_CATEGORIES).withMessage(`Category must be one of: ${EVENT_CATEGORIES.join(', ')}`),
];

const eventIdValidation = [
  param('id')
    .isMongoId().withMessage('Event ID must be a valid MongoDB ObjectId'),
];

const createEventValidation = [
  body('title')
    .exists({ checkFalsy: true }).withMessage('Title is required').bail()
    .isString().withMessage('Title must be a string').bail()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Title must be between 2 and 100 characters'),
  body('category')
    .exists({ checkFalsy: true }).withMessage('Category is required').bail()
    .isIn(EVENT_CATEGORIES).withMessage(`Category must be one of: ${EVENT_CATEGORIES.join(', ')}`),
  body('startDate')
    .exists({ checkFalsy: true }).withMessage('Start date is required').bail()
    .isISO8601().withMessage('Start date must be a valid ISO date'),
  body('endDate')
    .optional({ values: 'falsy' })
    .isISO8601().withMessage('End date must be a valid ISO date'),
  timeRule('startTime', true),
  timeRule('endTime', true),
  body('description')
    .optional({ values: 'falsy' })
    .isString().withMessage('Description must be a string').bail()
    .trim()
    .isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),
  bodyFieldsRule({ requireOneField: false }),
];

const updateEventValidation = [
  body('title')
    .optional()
    .isString().withMessage('Title must be a string').bail()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Title must be between 2 and 100 characters'),
  body('category')
    .optional()
    .isIn(EVENT_CATEGORIES).withMessage(`Category must be one of: ${EVENT_CATEGORIES.join(', ')}`),
  body('startDate')
    .optional()
    .isISO8601().withMessage('Start date must be a valid ISO date'),
  body('endDate')
    .optional()
    .isISO8601().withMessage('End date must be a valid ISO date'),
  timeRule('startTime', true),
  timeRule('endTime', true),
  body('description')
    .optional()
    .isString().withMessage('Description must be a string').bail()
    .trim()
    .isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),
  bodyFieldsRule({ requireOneField: true }),
];

module.exports = {
  listEventsValidation,
  eventIdValidation,
  createEventValidation,
  updateEventValidation,
};
