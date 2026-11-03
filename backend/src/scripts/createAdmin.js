const bcrypt = require('bcryptjs');
const { NODE_ENV } = require('../config/env');
const { connectDB, disconnectDB } = require('../config/database');
const User = require('../models/User');

const SALT_ROUNDS = 12;

async function main() {
  const name = process.env.ADMIN_NAME || 'System Administrator';
  const email = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';

  if (!email) {
    throw new Error('ADMIN_EMAIL is required');
  }

  if (password.length < 8) {
    throw new Error('ADMIN_PASSWORD must be at least 8 characters');
  }

  await connectDB();

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const existing = await User.findOne({ email });

  if (existing) {
    existing.name = name;
    existing.passwordHash = passwordHash;
    existing.role = 'admin';
    await existing.save();
    console.log(`Updated existing user as admin: ${email}`);
  } else {
    await User.create({
      name,
      email,
      passwordHash,
      role: 'admin',
    });
    console.log(`Created admin user: ${email}`);
  }

  await disconnectDB();
}

main().catch(async (error) => {
  console.error(error.message);
  await disconnectDB().catch(() => {});
  process.exit(1);
});
