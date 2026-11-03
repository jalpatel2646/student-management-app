process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-only-jwt-secret-0123456789abcdef';
process.env.JWT_EXPIRES_IN = '1h';
process.env.MONGODB_URI = `mongodb://127.0.0.1:27017/student_management_auth_test_${process.pid}_${Date.now()}`;

const { once } = require('node:events');
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const app = require('../src/app');
const User = require('../src/models/User');
const { connectDB, disconnectDB } = require('../src/config/database');

const ISSUER = 'student-management-api';
const AUDIENCE = 'student-management-client';

let server;
let baseUrl;
let adminToken;

function buildToken(subject, { secret = process.env.JWT_SECRET, expiresIn = '1h' } = {}) {
  return jwt.sign({}, secret, {
    subject,
    expiresIn,
    algorithm: 'HS256',
    issuer: ISSUER,
    audience: AUDIENCE,
  });
}

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = {};

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (token !== undefined) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const payload = await response.json();

  return { status: response.status, body: payload };
}

before(async () => {
  await connectDB();
  await mongoose.connection.dropDatabase();
  await User.init();

  await User.create({
    name: 'Admin',
    email: 'admin@example.test',
    passwordHash: await bcrypt.hash('StrongPass123!', 12),
    role: 'admin',
  });

  server = app.listen(0);
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${server.address().port}/api/v1`;

  const login = await request('/auth/login', {
    method: 'POST',
    authToken: null,
    body: { email: 'admin@example.test', password: 'StrongPass123!' },
  });
  adminToken = login.body.data.token;
});

after(async () => {
  if (server) {
    await new Promise((resolve) => {
      server.close(resolve);
    });
  }

  await mongoose.connection.dropDatabase();
  await disconnectDB();
});

test('registration hashes the password, returns a token, and ignores client role', async () => {
  const password = 'StrongPass123!';
  const response = await request('/auth/register', {
    method: 'POST',
    token: adminToken,
    token: adminToken,
    body: {
      name: 'Alice Student',
      email: 'ALICE@example.test',
      password,
      role: 'admin',
    },
  });

  assert.equal(response.status, 201);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.user.email, 'alice@example.test');
  assert.equal(response.body.data.user.role, 'student');
  assert.equal(response.body.data.user.passwordHash, undefined);
  assert.equal(typeof response.body.data.token, 'string');
  assert.deepEqual(response.body.meta, {});

  const storedUser = await User.findOne({ email: 'alice@example.test' }).select('+passwordHash');

  assert.ok(storedUser);
  assert.notEqual(storedUser.passwordHash, password);
  assert.equal(await bcrypt.compare(password, storedUser.passwordHash), true);
  assert.equal(bcrypt.getRounds(storedUser.passwordHash), 12);

  const payload = jwt.verify(response.body.data.token, process.env.JWT_SECRET, {
    algorithms: ['HS256'],
    issuer: ISSUER,
    audience: AUDIENCE,
  });

  assert.equal(payload.sub, storedUser.id);
  assert.equal(payload.role, undefined);
});

test('registration rejects duplicate emails regardless of casing', async () => {
  const first = await request('/auth/register', {
    method: 'POST',
    token: adminToken,
    body: {
      name: 'Bob Student',
      email: 'bob@example.test',
      password: 'StrongPass123!',
    },
  });

  assert.equal(first.status, 201);

  const duplicate = await request('/auth/register', {
    method: 'POST',
    token: adminToken,
    body: {
      name: 'Another Bob',
      email: 'BOB@example.test',
      password: 'AnotherPass123!',
    },
  });

  assert.equal(duplicate.status, 409);
  assert.equal(duplicate.body.success, false);
  assert.equal(duplicate.body.message, 'An account with this email already exists');
  assert.equal(await User.countDocuments({ email: 'bob@example.test' }), 1);
});

test('registration rejects invalid input', async () => {
  const response = await request('/auth/register', {
    method: 'POST',
    token: adminToken,
    body: {
      name: 'A',
      email: 'not-an-email',
      password: 'short',
    },
  });

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
  assert.equal(response.body.message, 'Validation failed');
  assert.ok(response.body.errors.includes('Name must be between 2 and 100 characters'));
  assert.ok(response.body.errors.includes('Email must be a valid email address'));
  assert.ok(response.body.errors.includes('Password must be at least 8 characters'));

  const oversizedPassword = await request('/auth/register', {
    method: 'POST',
    token: adminToken,
    body: {
      name: 'Long Password',
      email: 'long-password@example.test',
      password: 'a'.repeat(73),
    },
  });

  assert.equal(oversizedPassword.status, 400);
  assert.ok(oversizedPassword.body.errors.includes('Password cannot exceed 72 bytes'));
});

test('login accepts valid credentials and never returns the password hash', async () => {
  await request('/auth/register', {
    method: 'POST',
    token: adminToken,
    body: {
      name: 'Carol Student',
      email: 'carol@example.test',
      password: 'StrongPass123!',
    },
  });

  const response = await request('/auth/login', {
    method: 'POST',
    body: {
      email: 'CAROL@example.test',
      password: 'StrongPass123!',
    },
  });

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.user.email, 'carol@example.test');
  assert.equal(response.body.data.user.passwordHash, undefined);
  assert.equal(typeof response.body.data.token, 'string');
});

test('login rejects wrong passwords and unknown emails with the same response', async () => {
  const wrongPassword = await request('/auth/login', {
    method: 'POST',
    body: {
      email: 'carol@example.test',
      password: 'WrongPass123!',
    },
  });

  const unknownEmail = await request('/auth/login', {
    method: 'POST',
    body: {
      email: 'nobody@example.test',
      password: 'StrongPass123!',
    },
  });

  assert.equal(wrongPassword.status, 401);
  assert.equal(unknownEmail.status, 401);
  assert.equal(wrongPassword.body.message, 'Invalid email or password');
  assert.equal(unknownEmail.body.message, 'Invalid email or password');
  assert.equal(wrongPassword.body.data, undefined);
  assert.equal(unknownEmail.body.data, undefined);
});

test('current-user endpoint requires a valid, unexpired, correctly signed token', async () => {
  const login = await request('/auth/login', {
    method: 'POST',
    body: {
      email: 'carol@example.test',
      password: 'StrongPass123!',
    },
  });

  const validToken = login.body.data.token;

  const currentUser = await request('/auth/me', { token: validToken });
  assert.equal(currentUser.status, 200);
  assert.equal(currentUser.body.data.user.email, 'carol@example.test');
  assert.equal(currentUser.body.data.user.passwordHash, undefined);

  const missingToken = await request('/auth/me');
  assert.equal(missingToken.status, 401);
  assert.equal(missingToken.body.message, 'Authentication required');

  const malformedHeader = await request('/auth/me', { token: 'not-a-token' });
  assert.equal(malformedHeader.status, 401);
  assert.equal(malformedHeader.body.message, 'Invalid authentication token');

  const wrongSignature = await request('/auth/me', {
    token: buildToken('507f1f77bcf86cd799439011', { secret: 'wrong-test-secret-0123456789abcdef' }),
  });
  assert.equal(wrongSignature.status, 401);
  assert.equal(wrongSignature.body.message, 'Invalid authentication token');

  const expired = await request('/auth/me', {
    token: buildToken('507f1f77bcf86cd799439011', { expiresIn: -1 }),
  });
  assert.equal(expired.status, 401);
  assert.equal(expired.body.message, 'Authentication token has expired');

  const malformedSubject = await request('/auth/me', {
    token: buildToken('not-an-object-id'),
  });
  assert.equal(malformedSubject.status, 401);
  assert.equal(malformedSubject.body.message, 'Invalid authentication token');

  const missingUser = await request('/auth/me', {
    token: buildToken(new mongoose.Types.ObjectId().toString()),
  });
  assert.equal(missingUser.status, 401);
  assert.equal(missingUser.body.message, 'Authentication token is no longer valid');
});
