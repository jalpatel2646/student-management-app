const jwt = require('jsonwebtoken');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../config/env');

const JWT_ALGORITHM = 'HS256';
const JWT_ISSUER = 'student-management-api';
const JWT_AUDIENCE = 'student-management-client';
const MIN_SECRET_LENGTH = 32;
const JWT_EXPIRES_IN_PATTERN = /^[1-9]\d*[smhdwy]$/;
const INSECURE_SECRETS = new Set([
  'replace-with-a-long-random-secret',
  'replace-with-a-random-64-character-secret',
]);

function getJwtSecret() {
  if (
    !JWT_SECRET
    || JWT_SECRET.length < MIN_SECRET_LENGTH
    || INSECURE_SECRETS.has(JWT_SECRET)
  ) {
    throw new Error(
      'JWT_SECRET must be a non-placeholder secret of at least 32 characters',
    );
  }

  return JWT_SECRET;
}

function getJwtExpiresIn() {
  if (!JWT_EXPIRES_IN_PATTERN.test(JWT_EXPIRES_IN)) {
    throw new Error(
      'JWT_EXPIRES_IN must be a positive duration with a unit, for example 7d or 1h',
    );
  }

  return JWT_EXPIRES_IN;
}

function assertJwtConfig() {
  getJwtSecret();
  getJwtExpiresIn();
}

function signAccessToken(user) {
  return jwt.sign({}, getJwtSecret(), {
    subject: String(user._id),
    expiresIn: getJwtExpiresIn(),
    algorithm: JWT_ALGORITHM,
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  });
}

function verifyAccessToken(token) {
  return jwt.verify(token, getJwtSecret(), {
    algorithms: [JWT_ALGORITHM],
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  });
}

module.exports = {
  assertJwtConfig,
  signAccessToken,
  verifyAccessToken,
};
