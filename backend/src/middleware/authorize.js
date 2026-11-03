const HttpError = require('../utils/HttpError');

function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      next(new HttpError(401, 'Authentication required'));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new HttpError(403, 'You do not have permission to perform this action'));
      return;
    }

    next();
  };
}

module.exports = authorize;
