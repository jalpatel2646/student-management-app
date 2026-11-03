process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-only-jwt-secret-0123456789abcdef';
process.env.JWT_EXPIRES_IN = '1h';
process.env.MONGODB_URI = `mongodb://127.0.0.1:27017/student_management_attendance_test_${process.pid}_${Date.now()}`;

const { once } = require('node:events');
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

const app = require('../src/app');
const User = require('../src/models/User');
const Student = require('../src/models/Student');
const Attendance = require('../src/models/Attendance');
const { connectDB, disconnectDB } = require('../src/config/database');

let server;
let baseUrl;
let adminToken;
let studentToken;
let studentId;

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
  await Promise.all([User.init(), Student.init(), Attendance.init()]);

  server = app.listen(0);
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${server.address().port}/api/v1`;

  await User.create({
    name: 'Attendance Admin',
    email: 'attendance.admin@example.test',
    passwordHash: await bcrypt.hash('StrongPass123!', 12),
    role: 'admin',
  });

  const adminLogin = await request('/auth/login', {
    method: 'POST',
    authToken: null,
    body: { email: 'attendance.admin@example.test', password: 'StrongPass123!' },
  });
  assert.equal(adminLogin.status, 200);
  adminToken = adminLogin.body.data.token;

  const studentRegistration = await request('/auth/register', {
    method: 'POST',
    authToken: adminToken,
    body: {
      name: 'Attendance Student',
      email: 'attendance.student@example.test',
      password: 'StrongPass123!',
    },
  });
  assert.equal(studentRegistration.status, 201);
  studentToken = studentRegistration.body.data.token;

  const student = await request('/students', {
    method: 'POST',
    authToken: adminToken,
    body: {
      name: 'Test Student',
      enrollmentNumber: 'AT2024001',
      email: 'attendance.record@example.test',
      phone: '+919876543210',
      department: 'Computer Science',
      semester: 3,
    },
  });
  assert.equal(student.status, 201);
  studentId = student.body.data.student._id;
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

test('marks attendance for a student', async () => {
  const response = await request('/attendance', {
    method: 'POST',
    authToken: adminToken,
    body: {
      course: 'Computer Science',
      date: '2026-11-03',
      records: [{ student: studentId, status: 'present' }],
    },
  });

  assert.equal(response.status, 201);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.attendance.length, 1);
  assert.equal(response.body.data.attendance[0].status, 'present');
});

test('updates an existing attendance record', async () => {
  const response = await request('/attendance', {
    method: 'POST',
    authToken: adminToken,
    body: {
      course: 'Computer Science',
      date: '2026-11-03',
      records: [{ student: studentId, status: 'absent' }],
    },
  });

  assert.equal(response.status, 201);
  assert.equal(response.body.data.attendance[0].status, 'absent');
});

test('lists attendance with filters', async () => {
  const response = await request('/attendance?course=Computer&date=2026-11-03', {
    authToken: adminToken,
  });

  assert.equal(response.status, 200);
  assert.equal(response.body.data.attendance.length, 1);
  assert.equal(response.body.meta.count, 1);
});

test('returns an attendance summary', async () => {
  const response = await request(`/attendance/summary?student=${studentId}`, {
    authToken: adminToken,
  });

  assert.equal(response.status, 200);
  assert.equal(response.body.data.summary.total, 1);
  assert.equal(response.body.data.summary.absent, 1);
});

test('rejects attendance marking by a student', async () => {
  const response = await request('/attendance', {
    method: 'POST',
    authToken: studentToken,
    body: {
      course: 'Computer Science',
      date: '2026-11-04',
      records: [{ student: studentId, status: 'present' }],
    },
  });

  assert.equal(response.status, 403);
});

test('prevents a student from viewing another student attendance', async () => {
  const response = await request(`/attendance/summary?student=${studentId}`, {
    authToken: studentToken,
  });

  assert.equal(response.status, 403);
});

test('requires authentication for attendance routes', async () => {
  const list = await request('/attendance');
  const summary = await request(`/attendance/summary?student=${studentId}`);

  assert.equal(list.status, 401);
  assert.equal(summary.status, 401);
});

test('rejects invalid attendance input', async () => {
  const response = await request('/attendance', {
    method: 'POST',
    authToken: adminToken,
    body: {
      course: 'C',
      date: 'not-a-date',
      records: [],
    },
  });

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});
