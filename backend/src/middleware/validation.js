const { validationResult } = require('express-validator');

function validate(req, res, next) {
  const result = validationResult(req);

  if (result.isEmpty()) {
    next();
    return;
  }

  const errors = [...new Set(result.array().map((error) => error.msg))];

  res.status(400).json({
    success: false,
    message: 'Validation failed',
    errors,
  });
}

module.exports = validate;
