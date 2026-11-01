const bcrypt = require('bcryptjs');
const User = require('../models/User');
const HttpError = require('../utils/HttpError');
const { signAccessToken } = require('../utils/token');

const SALT_ROUNDS = 12;
const DUPLICATE_KEY_CODE = 11000;
const DUMMY_PASSWORD_HASH = '$2b$12$m..H4oapqszj7AHvsmnCtu2OgS/DyEzq0zVigElEx0Vazocw/K/pW';

function normalizeEmail(email) {
  return String(email).trim().toLowerCase();
}

async function registerUser({ name, email, password }) {
  const normalizedEmail = normalizeEmail(email);
  const existingUser = await User.exists({ email: normalizedEmail });

  if (existingUser) {
    throw new HttpError(409, 'An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  let user;

  try {
    user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash,
      role: 'student',
    });
  } catch (error) {
    if (error.code === DUPLICATE_KEY_CODE) {
      throw new HttpError(409, 'An account with this email already exists');
    }

    throw error;
  }

  return {
    user,
    token: signAccessToken(user),
  };
}

async function loginUser({ email, password }) {
  const user = await User.findOne({ email: normalizeEmail(email) }).select('+passwordHash');
  const passwordHash = user?.passwordHash || DUMMY_PASSWORD_HASH;
  const passwordMatches = await bcrypt.compare(password, passwordHash);

  if (!user || !user.passwordHash || !passwordMatches) {
    throw new HttpError(401, 'Invalid email or password');
  }

  return {
    user,
    token: signAccessToken(user),
  };
}

module.exports = {
  registerUser,
  loginUser,
};
