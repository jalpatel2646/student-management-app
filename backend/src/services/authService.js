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

async function updateProfile(userId, payload) {
  const user = await User.findById(userId);

  if (!user) {
    throw new HttpError(404, 'User not found');
  }

  if (payload.name !== undefined) {
    user.name = String(payload.name).trim();
  }

  if (payload.email !== undefined) {
    const normalizedEmail = normalizeEmail(payload.email);
    const existing = await User.findOne({ email: normalizedEmail, _id: { $ne: userId } });

    if (existing) {
      throw new HttpError(409, 'An account with this email already exists');
    }

    user.email = normalizedEmail;
  }

  if (payload.avatar !== undefined) {
    user.avatar = String(payload.avatar).trim();
  }

  await user.save();
  return user;
}

async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+passwordHash');

  if (!user || !user.passwordHash) {
    throw new HttpError(404, 'User not found');
  }

  const currentMatches = await bcrypt.compare(currentPassword, user.passwordHash);

  if (!currentMatches) {
    throw new HttpError(401, 'Current password is incorrect');
  }

  user.passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  await user.save();
  return user;
}

async function createUser({ name, email, password, role = 'student' }) {
  const normalizedEmail = normalizeEmail(email);
  const existingUser = await User.exists({ email: normalizedEmail });

  if (existingUser) {
    throw new HttpError(409, 'An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  try {
    return await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash,
      role,
    });
  } catch (error) {
    if (error.code === DUPLICATE_KEY_CODE) {
      throw new HttpError(409, 'An account with this email already exists');
    }

    throw error;
  }
}

module.exports = {
  registerUser,
  loginUser,
  updateProfile,
  changePassword,
  createUser,
};
