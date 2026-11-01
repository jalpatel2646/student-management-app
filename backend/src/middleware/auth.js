const mongoose = require('mongoose');
const User = require('../models/User');
const HttpError = require('../utils/HttpError');
const { verifyAccessToken } = require('../utils/token');

async function authenticate(req, res, next) {
  try {
    const authorization = req.get('authorization');
    const match = typeof authorization === 'string'
      ? authorization.match(/^Bearer\s+(.+)$/i)
      : null;

    if (!match) {
      throw new HttpError(401, 'Authentication required');
    }

    const token = match[1].trim();

    if (!token) {
      throw new HttpError(401, 'Authentication required');
    }

    let payload;

    try {
      payload = verifyAccessToken(token);
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw new HttpError(401, 'Authentication token has expired');
      }

      if (error.name === 'JsonWebTokenError' || error.name === 'NotBeforeError') {
        throw new HttpError(401, 'Invalid authentication token');
      }

      throw error;
    }

    if (!payload.sub || !mongoose.isValidObjectId(payload.sub)) {
      throw new HttpError(401, 'Invalid authentication token');
    }

    const user = await User.findById(payload.sub);

    if (!user) {
      throw new HttpError(401, 'Authentication token is no longer valid');
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = authenticate;
