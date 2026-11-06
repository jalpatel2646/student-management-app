process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-only-jwt-secret-0123456789abcdef';
process.env.JWT_EXPIRES_IN = '1h';
process.env.MONGODB_URI = `mongodb://127.0.0.1:27017/student_management_leaves_test_${process.pid}_${Date.now()}`;

const { once } = require('node:events');
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

const app = require('../src/app');
const User = require('../src/models/User');
const Student = require('../src/models/Student');
const Leave = require('../src/models/Leave');
const { connectDB, disconnectDB } = require('../src/config/database');

let server;
let baseUrl;
let adminToken;
let studentToken;
let studentId;
let otherStudentToken;

async function request(path, { method = 'GET', body, authToken } = {}) {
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
  await Promise.all([User.init(), Student.init(), Leave.init()]);

  server = app.listen(0);
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${server.address().port}/api/v1`;

  await User.create({
    name: 'Leaves Admin',
    email: 'leaves.admin@example.test',
    passwordHash: await bcrypt.hash('StrongPass123!', 12),
    role: 'admin',
  });

  const adminLogin = await request('/auth/login', {
    method: 'POST',
    body: { email: 'leaves.admin@example.test', password: 'StrongPass123!' },
  });
  assert.equal(adminLogin.status, 200);
  adminToken = adminLogin.body.data.token;

  const studentRegistration = await request('/auth/register', {
    method: 'POST',
    authToken: adminToken,
    body: {
      name: 'Leave Student',
      email: 'leave.student@example.test',
      password: 'StrongPass123!',
    },
  });
  assert.equal(studentRegistration.status, 201);
  studentToken = studentRegistration.body.data.token;

  const student = await request('/students', {
    method: 'POST',
    authToken: adminToken,
    body: {
      name: 'Leave Student Record',
      enrollmentNumber: 'LV2024001',
      email: 'leave.student@example.test',
      phone: '+919876543210',
      department: 'Computer Science',
      semester: 3,
    },
  });
  assert.equal(student.status, 201);
  studentId = student.body.data.student._id;

  const otherRegistration = await request('/auth/register', {
    method: 'POST',
    authToken: adminToken,
    body: {
      name: 'No Record Student',
      email: 'no.record@example.test',
      password: 'StrongPass123!',
    },
  });
  assert.equal(otherRegistration.status, 201);
  otherStudentToken = otherRegistration.body.data.token;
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

test('student applies for leave and it starts as pending', async () => {
  const response = await request('/leaves', {
    method: 'POST',
    authToken: studentToken,
    body: {
      reason: 'sick_leave',
      startDate: '2026-11-12',
      endDate: '2026-11-13',
      note: 'Fever',
    },
  });

  assert.equal(response.status, 201);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.leave.status, 'pending');
  assert.equal(response.body.data.leave.reason, 'sick_leave');
  assert.equal(String(response.body.data.leave.student), studentId);
  assert.equal(response.body.data.leave.reviewedBy, null);
});

test('leave application without a student record is rejected', async () => {
  const response = await request('/leaves', {
    method: 'POST',
    authToken: otherStudentToken,
    body: { reason: 'personal_reasons', startDate: '2026-11-14' },
  });

  assert.equal(response.status, 404);
});

test('invalid leave reasons and bad date ranges are rejected', async () => {
  const badReason = await request('/leaves', {
    method: 'POST',
    authToken: studentToken,
    body: { reason: 'vacation', startDate: '2026-11-15' },
  });
  assert.equal(badReason.status, 400);

  const badRange = await request('/leaves', {
    method: 'POST',
    authToken: studentToken,
    body: { reason: 'travel', startDate: '2026-11-20', endDate: '2026-11-10' },
  });
  assert.equal(badRange.status, 400);
});

test('students only see their own leaves, admin sees all', async () => {
  await request('/leaves', {
    method: 'POST',
    authToken: adminToken,
    body: { student: studentId, reason: 'duty_leave', startDate: '2026-11-18' },
  });

  const secondRegistration = await request('/auth/register', {
    method: 'POST',
    authToken: adminToken,
    body: {
      name: 'Second Leave Student',
      email: 'second.leave@example.test',
      password: 'StrongPass123!',
    },
  });
  assert.equal(secondRegistration.status, 201);

  const secondStudent = await request('/students', {
    method: 'POST',
    authToken: adminToken,
    body: {
      name: 'Second Leave Record',
      enrollmentNumber: 'LV2024002',
      email: 'second.leave@example.test',
      phone: '+919876543211',
      department: 'Computer Science',
      semester: 3,
    },
  });
  assert.equal(secondStudent.status, 201);

  await request('/leaves', {
    method: 'POST',
    authToken: adminToken,
    body: {
      student: secondStudent.body.data.student._id,
      reason: 'family_functions',
      startDate: '2026-11-16',
    },
  });

  const studentList = await request('/leaves', { authToken: studentToken });
  assert.equal(studentList.status, 200);
  assert.equal(studentList.body.meta.count, 2);

  const adminList = await request('/leaves', { authToken: adminToken });
  assert.equal(adminList.status, 200);
  assert.equal(adminList.body.meta.count, 3);
});

test('date-range filtering returns overlapping leaves only', async () => {
  const november = await request('/leaves?from=2026-11-01&to=2026-11-30', { authToken: adminToken });
  assert.equal(november.status, 200);
  assert.equal(november.body.meta.count, 3);

  const october = await request('/leaves?from=2026-10-01&to=2026-10-31', { authToken: adminToken });
  assert.equal(october.status, 200);
  assert.equal(october.body.meta.count, 0);
});

test('students cannot review leaves', async () => {
  const list = await request('/leaves', { authToken: adminToken });
  const pending = list.body.data.leaves.find((leave) => leave.status === 'pending');

  const response = await request(`/leaves/${pending._id}`, {
    method: 'PATCH',
    authToken: studentToken,
    body: { status: 'approved' },
  });

  assert.equal(response.status, 403);
});

test('admin approves a leave and cannot review it twice', async () => {
  const list = await request('/leaves', { authToken: adminToken });
  const pending = list.body.data.leaves.find((leave) => leave.status === 'pending');

  const approved = await request(`/leaves/${pending._id}`, {
    method: 'PATCH',
    authToken: adminToken,
    body: { status: 'approved' },
  });

  assert.equal(approved.status, 200);
  assert.equal(approved.body.data.leave.status, 'approved');
  assert.ok(approved.body.data.leave.reviewedBy);

  const again = await request(`/leaves/${pending._id}`, {
    method: 'PATCH',
    authToken: adminToken,
    body: { status: 'rejected' },
  });
  assert.equal(again.status, 400);
});
