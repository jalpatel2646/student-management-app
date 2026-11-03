process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-only-jwt-secret-0123456789abcdef';
process.env.JWT_EXPIRES_IN = '1h';
process.env.MONGODB_URI = `mongodb://127.0.0.1:27017/student_management_students_test_${process.pid}_${Date.now()}`;

const { once } = require('node:events');
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

const app = require('../src/app');
const User = require('../src/models/User');
const Student = require('../src/models/Student');
const { connectDB, disconnectDB } = require('../src/config/database');

let server;
let baseUrl;
let adminToken;
let token;
let primaryStudentId;
let primaryCreatedAt;

function studentPayload(overrides = {}) {
  return {
    name: 'Test Student',
    enrollmentNumber: 'CS2024001',
    email: 'student.one@example.test',
    phone: '+919876543210',
    department: 'Computer Science',
    semester: 3,
    ...overrides,
  };
}

async function request(path, { method = 'GET', body, authToken = token } = {}) {
  const headers = {};

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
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
  await Promise.all([User.init(), Student.init()]);

  await User.create({
    name: 'Admin',
    email: 'admin@example.test',
    passwordHash: await bcrypt.hash('StrongPass123!', 12),
    role: 'admin',
  });

  server = app.listen(0);
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${server.address().port}/api/v1`;

  const adminLogin = await request('/auth/login', {
    method: 'POST',
    authToken: null,
    body: { email: 'admin@example.test', password: 'StrongPass123!' },
  });
  adminToken = adminLogin.body.data.token;

  const registration = await request('/auth/register', {
    method: 'POST',
    authToken: adminToken,
    body: {
      name: 'CRUD Owner',
      email: 'crud.owner@example.test',
      password: 'StrongPass123!',
    },
  });

  assert.equal(registration.status, 201);
  await User.updateOne(
    { email: 'crud.owner@example.test' },
    { $set: { role: 'admin' } },
  );
  token = registration.body.data.token;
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

test('creates a student and normalizes enrollment number and email', async () => {
  const response = await request('/students', {
    method: 'POST',
    body: studentPayload({
      enrollmentNumber: 'cs2024001',
      email: 'STUDENT.ONE@example.test',
    }),
  });

  assert.equal(response.status, 201);
  assert.equal(response.body.success, true);
  assert.equal(response.body.message, 'Student created');
  assert.equal(response.body.data.student.enrollmentNumber, 'CS2024001');
  assert.equal(response.body.data.student.email, 'student.one@example.test');
  assert.equal(response.body.data.student.passwordHash, undefined);
  assert.ok(response.body.data.student._id);
  assert.ok(response.body.data.student.createdAt);
  assert.ok(response.body.data.student.updatedAt);

  primaryStudentId = response.body.data.student._id;
  primaryCreatedAt = response.body.data.student.createdAt;
});

test('lists students and retrieves one by ID', async () => {
  const second = await request('/students', {
    method: 'POST',
    body: studentPayload({
      name: 'Second Student',
      enrollmentNumber: 'CS2024002',
      email: 'student.two@example.test',
    }),
  });

  assert.equal(second.status, 201);

  const list = await request('/students');
  assert.equal(list.status, 200);
  assert.equal(list.body.success, true);
  assert.ok(Array.isArray(list.body.data.students));
  assert.ok(list.body.data.students.length >= 2);
  assert.equal(list.body.meta.count, list.body.data.students.length);
  assert.ok(list.body.data.students.some((student) => student._id === primaryStudentId));

  const single = await request(`/students/${primaryStudentId}`);
  assert.equal(single.status, 200);
  assert.equal(single.body.data.student._id, primaryStudentId);
  assert.equal(single.body.data.student.email, 'student.one@example.test');
});

test('rejects invalid IDs and nonexistent records', async () => {
  const invalidGet = await request('/students/not-an-object-id');
  assert.equal(invalidGet.status, 400);
  assert.ok(
    invalidGet.body.errors.includes('Student ID must be a valid MongoDB ObjectId'),
  );

  const invalidPatch = await request('/students/not-an-object-id', {
    method: 'PATCH',
    body: { name: 'Updated Name' },
  });
  assert.equal(invalidPatch.status, 400);

  const invalidDelete = await request('/students/not-an-object-id', {
    method: 'DELETE',
  });
  assert.equal(invalidDelete.status, 400);

  const missingId = new mongoose.Types.ObjectId().toString();

  const missingGet = await request(`/students/${missingId}`);
  assert.equal(missingGet.status, 404);
  assert.equal(missingGet.body.message, 'Student not found');

  const missingPatch = await request(`/students/${missingId}`, {
    method: 'PATCH',
    body: { name: 'Updated Name' },
  });
  assert.equal(missingPatch.status, 404);
  assert.equal(missingPatch.body.message, 'Student not found');

  const missingDelete = await request(`/students/${missingId}`, {
    method: 'DELETE',
  });
  assert.equal(missingDelete.status, 404);
  assert.equal(missingDelete.body.message, 'Student not found');
});

test('updates mutable fields and rejects server-managed fields', async () => {
  const update = await request(`/students/${primaryStudentId}`, {
    method: 'PATCH',
    body: {
      name: 'Updated Student',
      department: 'Information Technology',
      semester: 4,
    },
  });

  assert.equal(update.status, 200);
  assert.equal(update.body.data.student.name, 'Updated Student');
  assert.equal(update.body.data.student.department, 'Information Technology');
  assert.equal(update.body.data.student.semester, 4);
  assert.equal(update.body.data.student._id, primaryStudentId);
  assert.equal(update.body.data.student.createdAt, primaryCreatedAt);

  const serverManaged = await request(`/students/${primaryStudentId}`, {
    method: 'PATCH',
    body: { createdAt: new Date().toISOString() },
  });
  assert.equal(serverManaged.status, 400);
  assert.ok(
    serverManaged.body.errors.includes('Fields cannot be set or modified: createdAt'),
  );

  const idModification = await request(`/students/${primaryStudentId}`, {
    method: 'PATCH',
    body: { _id: new mongoose.Types.ObjectId().toString() },
  });
  assert.equal(idModification.status, 400);
  assert.ok(idModification.body.errors.includes('Fields cannot be set or modified: _id'));

  const roleModification = await request(`/students/${primaryStudentId}`, {
    method: 'PATCH',
    body: { role: 'admin' },
  });
  assert.equal(roleModification.status, 400);
  assert.ok(roleModification.body.errors.includes('Fields cannot be set or modified: role'));

  const emptyUpdate = await request(`/students/${primaryStudentId}`, {
    method: 'PATCH',
    body: {},
  });
  assert.equal(emptyUpdate.status, 400);
  assert.ok(emptyUpdate.body.errors.includes('At least one field is required'));

  const invalidEmail = await request(`/students/${primaryStudentId}`, {
    method: 'PATCH',
    body: { email: 'not-an-email' },
  });
  assert.equal(invalidEmail.status, 400);

  const invalidSemester = await request(`/students/${primaryStudentId}`, {
    method: 'PATCH',
    body: { semester: 13 },
  });
  assert.equal(invalidSemester.status, 400);
});

test('rejects invalid input on create', async () => {
  const missingFields = await request('/students', {
    method: 'POST',
    body: {},
  });

  assert.equal(missingFields.status, 400);
  assert.equal(missingFields.body.message, 'Validation failed');
  assert.ok(missingFields.body.errors.includes('Name is required'));
  assert.ok(missingFields.body.errors.includes('Enrollment number is required'));
  assert.ok(missingFields.body.errors.includes('Email is required'));
  assert.ok(missingFields.body.errors.includes('Phone number is required'));
  assert.ok(missingFields.body.errors.includes('Department is required'));
  assert.ok(missingFields.body.errors.includes('Semester is required'));

  const forbiddenField = await request('/students', {
    method: 'POST',
    body: studentPayload({
      enrollmentNumber: 'CS2024099',
      email: 'forbidden@example.test',
      role: 'admin',
    }),
  });

  assert.equal(forbiddenField.status, 400);
  assert.ok(
    forbiddenField.body.errors.includes('Fields cannot be set or modified: role'),
  );

  const invalidValues = await request('/students', {
    method: 'POST',
    body: studentPayload({
      name: 'A',
      enrollmentNumber: '!',
      email: 'invalid',
      phone: 'call-me',
      department: 'X',
      semester: 2.5,
    }),
  });

  assert.equal(invalidValues.status, 400);
  assert.ok(invalidValues.body.errors.length >= 5);
});

test('rejects duplicate enrollment numbers and emails on create and update', async () => {
  const first = await request('/students', {
    method: 'POST',
    body: studentPayload({
      enrollmentNumber: 'DUP1001',
      email: 'dup.first@example.test',
    }),
  });
  assert.equal(first.status, 201);

  const duplicateEnrollment = await request('/students', {
    method: 'POST',
    body: studentPayload({
      enrollmentNumber: 'DUP1001',
      email: 'dup.second@example.test',
    }),
  });
  assert.equal(duplicateEnrollment.status, 409);
  assert.equal(
    duplicateEnrollment.body.message,
    'A record with the same enrollment number already exists',
  );

  const duplicateEmail = await request('/students', {
    method: 'POST',
    body: studentPayload({
      enrollmentNumber: 'DUP1002',
      email: 'dup.first@example.test',
    }),
  });
  assert.equal(duplicateEmail.status, 409);
  assert.equal(
    duplicateEmail.body.message,
    'A record with the same email already exists',
  );

  const third = await request('/students', {
    method: 'POST',
    body: studentPayload({
      enrollmentNumber: 'DUP1003',
      email: 'dup.third@example.test',
    }),
  });
  assert.equal(third.status, 201);

  const duplicateOnUpdate = await request(`/students/${third.body.data.student._id}`, {
    method: 'PATCH',
    body: { enrollmentNumber: 'DUP1001' },
  });

  assert.equal(duplicateOnUpdate.status, 409);
  assert.equal(
    duplicateOnUpdate.body.message,
    'A record with the same enrollment number already exists',
  );
});

test('deletes a student and returns 404 afterward', async () => {
  const created = await request('/students', {
    method: 'POST',
    body: studentPayload({
      enrollmentNumber: 'DEL1001',
      email: 'delete.me@example.test',
    }),
  });
  assert.equal(created.status, 201);

  const id = created.body.data.student._id;

  const deleted = await request(`/students/${id}`, { method: 'DELETE' });
  assert.equal(deleted.status, 200);
  assert.equal(deleted.body.message, 'Student deleted');
  assert.equal(deleted.body.data.id, id);

  const afterDelete = await request(`/students/${id}`);
  assert.equal(afterDelete.status, 404);
  assert.equal(afterDelete.body.message, 'Student not found');

  const secondDelete = await request(`/students/${id}`, { method: 'DELETE' });
  assert.equal(secondDelete.status, 404);
});

test('rejects unauthenticated and invalid-token requests on every route', async () => {
  const requests = [
    { method: 'POST', path: '/students', body: studentPayload() },
    { method: 'GET', path: '/students' },
    { method: 'GET', path: `/students/${primaryStudentId}` },
    { method: 'PATCH', path: `/students/${primaryStudentId}`, body: { name: 'No Auth' } },
    { method: 'DELETE', path: `/students/${primaryStudentId}` },
  ];

  for (const item of requests) {
    const withoutToken = await request(item.path, {
      method: item.method,
      body: item.body,
      authToken: null,
    });

    assert.equal(withoutToken.status, 401);
    assert.equal(withoutToken.body.message, 'Authentication required');
  }

  const invalidToken = await request('/students', {
    authToken: 'not-a-valid-token',
  });

  assert.equal(invalidToken.status, 401);
  assert.equal(invalidToken.body.message, 'Invalid authentication token');
});
