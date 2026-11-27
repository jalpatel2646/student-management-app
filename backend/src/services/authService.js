const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Student = require('../models/Student');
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

  // Ensure a linked Student record exists for newly registered student accounts
  try {
    const existingStudent = await Student.findOne({ email: normalizedEmail });
    if (!existingStudent) {
      const prefix = normalizedEmail.split('@')[0];
      let enrollmentNumber = prefix.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
      if (enrollmentNumber.length < 3) {
        enrollmentNumber = `STU${Math.floor(100000 + Math.random() * 900000)}`;
      }
      const taken = await Student.exists({ enrollmentNumber });
      if (taken) {
        enrollmentNumber = `${enrollmentNumber.slice(0, 24)}_${Math.floor(1000 + Math.random() * 9000)}`;
      }

      await Student.create({
        name: String(name).trim() || prefix || 'Student',
        email: normalizedEmail,
        enrollmentNumber,
        phone: '+1000000000',
        department: 'Computer Science',
        semester: 1,
        transport: 'none',
      });
    }
  } catch {
    // Non-fatal if student creation fails on register
  }

  return {
    user,
    token: signAccessToken(user),
  };
}

async function loginUser({ email, password }) {
  const normalized = normalizeEmail(email);
  const user = await User.findOne({
    $or: [
      { email: normalized },
      { email: `${normalized}@gmail.com` },
      { email: `${normalized}@example.com` },
    ],
  }).select('+passwordHash');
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

  const previousEmail = user.email;
  let nextEmail;

  if (payload.name !== undefined) {
    user.name = String(payload.name).trim();
  }

  if (payload.email !== undefined) {
    nextEmail = normalizeEmail(payload.email);
    const existing = await User.findOne({ email: nextEmail, _id: { $ne: userId } });

    if (existing) {
      throw new HttpError(409, 'An account with this email already exists');
    }

    user.email = nextEmail;
  }

  if (payload.avatar !== undefined) {
    user.avatar = String(payload.avatar).trim();
  }

  // Student-scoped data (attendance, results, leaves, dashboard) is linked by
  // email, so keep the linked Student record in sync with the account.
  if (user.role === 'student' && (nextEmail !== undefined || payload.name !== undefined)) {
    const student = await Student.findOne({ email: previousEmail });

    if (student) {
      if (nextEmail !== undefined && nextEmail !== previousEmail) {
        const emailTaken = await Student.exists({ email: nextEmail, _id: { $ne: student._id } });

        if (emailTaken) {
          throw new HttpError(409, 'A student record with this email already exists');
        }

        student.email = nextEmail;
      }

      if (payload.name !== undefined) {
        student.name = String(payload.name).trim();
      }

      await student.save();
    }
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
