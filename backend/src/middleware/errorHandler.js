const { NODE_ENV } = require('../config/env');

const DUPLICATE_KEY_CODE = 11000;
const FIELD_LABELS = {
  email: 'email',
  enrollmentNumber: 'enrollment number',
};

function isDuplicateKeyError(err) {
  return Boolean(err) && err.code === DUPLICATE_KEY_CODE;
}

function isValidationError(err) {
  return Boolean(err) && err.name === 'ValidationError';
}

function resolveStatusCode(err) {
  if (isDuplicateKeyError(err)) {
    return 409;
  }

  if (isValidationError(err)) {
    return 400;
  }

  if (Number.isInteger(err.statusCode)) {
    return err.statusCode;
  }

  if (Number.isInteger(err.status)) {
    return err.status;
  }

  return 500;
}

function resolveDuplicateKeyMessage(err) {
  const fields = Object.keys(err.keyValue || {});

  if (fields.length === 0) {
    fields.push(...Object.keys(err.keyPattern || {}));
  }

  if (fields.length === 0) {
    return 'A record with the same unique value already exists';
  }

  const labels = fields.map((field) => FIELD_LABELS[field] || field);
  return `A record with the same ${labels.join(', ')} already exists`;
}

function resolveValidationErrors(err) {
  if (Array.isArray(err.errors)) {
    return err.errors;
  }

  if (!isValidationError(err) || !err.errors) {
    return [];
  }

  return Object.values(err.errors).map((error) => error.message);
}

function errorHandler(err, req, res, next) {
  const statusCode = resolveStatusCode(err);
  const isServerError = statusCode >= 500;
  let message;

  if (isDuplicateKeyError(err)) {
    message = resolveDuplicateKeyMessage(err);
  } else if (isValidationError(err)) {
    message = 'Validation failed';
  } else {
    message = isServerError && NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message || 'Internal server error';
  }

  if (isServerError && NODE_ENV !== 'production') {
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors: resolveValidationErrors(err),
  });
}

module.exports = errorHandler;
