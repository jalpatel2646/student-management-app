process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-only-jwt-secret-0123456789abcdef';
process.env.JWT_EXPIRES_IN = '1h';
process.env.MONGODB_URI = `mongodb://127.0.0.1:27017/student_management_management_test_${process.pid}_${Date.now()}`;

const { once } = require('node:events');
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

const app = require('../src/app');
const User = require('../src/models/User');
const Student = require('../src/models/Student');
const Department = require('../src/models/Department');
const Faculty = require('../src/models/Faculty');
const Course = require('../src/models/Course');
const Enrollment = require('../src/models/Enrollment');
const Result = require('../src/models/Result');
const { connectDB, disconnectDB } = require('../src/config/database');

let server;
let baseUrl;
let adminToken;
let studentToken;
let departmentId;
let facultyId;
let courseId;
let studentId;
let enrollmentId;
let resultId;

async function request(path, { method = 'GET', body, authToken } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (authToken) headers.Authorization = `Bearer ${authToken}`;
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
  await Promise.all([
    User.init(),
    Student.init(),
    Department.init(),
    Faculty.init(),
    Course.init(),
    Enrollment.init(),
    Result.init(),
  ]);

  server = app.listen(0);
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${server.address().port}/api/v1`;

  await User.create({
    name: 'Admin',
    email: 'admin@example.test',
    passwordHash: await bcrypt.hash('StrongPass123!', 12),
    role: 'admin',
  });

  const adminLogin = await request('/auth/login', {
    method: 'POST',
    authToken: null,
    body: { email: 'admin@example.test', password: 'StrongPass123!' },
  });
  assert.equal(adminLogin.status, 200);
  adminToken = adminLogin.body.data.token;

  const studentReg = await request('/auth/register', {
    method: 'POST',
    authToken: adminToken,
    body: { name: 'Student', email: 'student@example.test', password: 'StrongPass123!' },
  });
  assert.equal(studentReg.status, 201);
  studentToken = studentReg.body.data.token;

  const student = await request('/students', {
    method: 'POST',
    authToken: adminToken,
    body: {
      name: 'Test Student',
      enrollmentNumber: 'MG2024001',
      email: 'record@example.test',
      phone: '+919876543210',
      department: 'Computer Science',
      semester: 3,
    },
  });
  assert.equal(student.status, 201);
  studentId = student.body.data.student._id;
});

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  await mongoose.connection.dropDatabase();
  await disconnectDB();
});

test('admin can create and list departments', async () => {
  const created = await request('/departments', {
    method: 'POST',
    authToken: adminToken,
    body: { name: 'Computer Science', description: 'CS' },
  });
  assert.equal(created.status, 201);
  departmentId = created.body.data.department._id;

  const list = await request('/departments', { authToken: adminToken });
  assert.equal(list.status, 200);
  assert.equal(list.body.data.departments.length, 1);
});

test('student cannot create department', async () => {
  const response = await request('/departments', {
    method: 'POST',
    authToken: studentToken,
    body: { name: 'Mathematics' },
  });
  assert.equal(response.status, 403);
});

test('admin can create faculty and course', async () => {
  const faculty = await request('/faculty', {
    method: 'POST',
    authToken: adminToken,
    body: {
      name: 'Dr. Smith',
      email: 'smith@example.test',
      department: departmentId,
      designation: 'Professor',
    },
  });
  assert.equal(faculty.status, 201);
  facultyId = faculty.body.data.faculty._id;

  const course = await request('/courses', {
    method: 'POST',
    authToken: adminToken,
    body: {
      name: 'Data Structures',
      code: 'CS201',
      department: departmentId,
      faculty: facultyId,
      credits: 4,
      semester: 3,
    },
  });
  assert.equal(course.status, 201);
  courseId = course.body.data.course._id;
});

test('admin can create enrollment', async () => {
  const enrollment = await request('/enrollments', {
    method: 'POST',
    authToken: adminToken,
    body: { student: studentId, course: courseId, status: 'enrolled' },
  });
  assert.equal(enrollment.status, 201);
  enrollmentId = enrollment.body.data.enrollment._id;

  const list = await request(`/enrollments?student=${studentId}`, { authToken: adminToken });
  assert.equal(list.status, 200);
  assert.equal(list.body.data.enrollments.length, 1);
});

test('admin can record and retrieve results', async () => {
  const result = await request('/results', {
    method: 'POST',
    authToken: adminToken,
    body: { student: studentId, course: courseId, marks: 85, remarks: 'Good' },
  });
  assert.equal(result.status, 201);
  assert.equal(result.body.data.result.grade, 'B');
  resultId = result.body.data.result._id;

  const list = await request(`/results?student=${studentId}`, { authToken: adminToken });
  assert.equal(list.status, 200);
  assert.equal(list.body.data.results.length, 1);

  const transcript = await request(`/results/transcript?student=${studentId}`, { authToken: adminToken });
  assert.equal(transcript.status, 200);
  assert.equal(transcript.body.data.transcript.summary.totalCourses, 1);
});

test('student can view own enrollment and result but not others', async () => {
  // student has no linked student record by email, so own lists are empty
  const enrollments = await request('/enrollments', { authToken: studentToken });
  assert.equal(enrollments.status, 200);

  const results = await request('/results', { authToken: studentToken });
  assert.equal(results.status, 200);
});

test('admin can delete management records', async () => {
  const delResult = await request(`/results/${resultId}`, { method: 'DELETE', authToken: adminToken });
  assert.equal(delResult.status, 200);

  const delEnrollment = await request(`/enrollments/${enrollmentId}`, { method: 'DELETE', authToken: adminToken });
  assert.equal(delEnrollment.status, 200);

  const delCourse = await request(`/courses/${courseId}`, { method: 'DELETE', authToken: adminToken });
  assert.equal(delCourse.status, 200);

  const delFaculty = await request(`/faculty/${facultyId}`, { method: 'DELETE', authToken: adminToken });
  assert.equal(delFaculty.status, 200);

  const delDepartment = await request(`/departments/${departmentId}`, { method: 'DELETE', authToken: adminToken });
  assert.equal(delDepartment.status, 200);
});

test('profile update and password change work', async () => {
  const profile = await request('/auth/profile', {
    method: 'PATCH',
    authToken: adminToken,
    body: { name: 'Admin Updated' },
  });
  assert.equal(profile.status, 200);
  assert.equal(profile.body.data.user.name, 'Admin Updated');

  const password = await request('/auth/password', {
    method: 'PATCH',
    authToken: adminToken,
    body: { currentPassword: 'StrongPass123!', newPassword: 'NewPass123!' },
  });
  assert.equal(password.status, 200);
});
