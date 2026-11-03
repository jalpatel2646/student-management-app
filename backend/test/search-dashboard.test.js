process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-only-jwt-secret-0123456789abcdef';
process.env.JWT_EXPIRES_IN = '1h';
process.env.MONGODB_URI = `mongodb://127.0.0.1:27017/student_management_search_dashboard_test_${process.pid}_${Date.now()}`;

const { once } = require('node:events');
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

const app = require('../src/app');
const User = require('../src/models/User');
const Student = require('../src/models/Student');
const { connectDB, disconnectDB } = require('../src/config/database');

const SEED_STUDENTS = [
  {
    name: 'Dharmi Patel',
    enrollmentNumber: 'CS2024001',
    email: 'dharmi.patel@example.test',
    phone: '+919876543211',
    department: 'Computer Science',
    semester: 2,
  },
  {
    name: 'Dhruv Shah',
    enrollmentNumber: 'CS2024002',
    email: 'dhruv.shah@example.test',
    phone: '+919876543212',
    department: 'Computer Engineering',
    semester: 2,
  },
  {
    name: 'Meera Joshi',
    enrollmentNumber: 'ME2024003',
    email: 'meera.joshi@example.test',
    phone: '+919876543213',
    department: 'Mechanical Engineering',
    semester: 4,
  },
  {
    name: 'Regex (Test)',
    enrollmentNumber: 'CS2024004',
    email: 'regex.test@example.test',
    phone: '+919876543214',
    department: 'Computer Science',
    semester: 6,
  },
];

let server;
let baseUrl;
let adminToken;
let token;

function buildQuery(path, params) {
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    query.set(key, String(value));
  }

  const encoded = query.toString();
  return encoded ? `${path}?${encoded}` : path;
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

function sortedNames(response) {
  return response.body.data.students.map((student) => student.name).sort();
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
      name: 'Search Owner',
      email: 'search.owner@example.test',
      password: 'StrongPass123!',
    },
  });

  assert.equal(registration.status, 201);
  await User.updateOne(
    { email: 'search.owner@example.test' },
    { $set: { role: 'admin' } },
  );
  token = registration.body.data.token;

  for (const student of SEED_STUDENTS) {
    const created = await request('/students', {
      method: 'POST',
      body: student,
    });

    assert.equal(created.status, 201);
  }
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

test('searches by name and enrollment number with escaped, case-insensitive terms', async () => {
  const byName = await request(buildQuery('/students', { search: 'Dharmi' }));
  assert.equal(byName.status, 200);
  assert.equal(byName.body.meta.count, 1);
  assert.deepEqual(sortedNames(byName), ['Dharmi Patel']);

  const lowercaseName = await request(buildQuery('/students', { search: 'dharmi' }));
  assert.equal(lowercaseName.status, 200);
  assert.deepEqual(sortedNames(lowercaseName), ['Dharmi Patel']);

  const byEnrollment = await request(buildQuery('/students', { search: 'CS2024' }));
  assert.equal(byEnrollment.status, 200);
  assert.equal(byEnrollment.body.meta.count, 3);
  assert.deepEqual(sortedNames(byEnrollment), [
    'Dharmi Patel',
    'Dhruv Shah',
    'Regex (Test)',
  ]);

  const escapedParentheses = await request(
    buildQuery('/students', { search: '(Test)' }),
  );
  assert.equal(escapedParentheses.status, 200);
  assert.deepEqual(sortedNames(escapedParentheses), ['Regex (Test)']);

  const escapedWildcard = await request(buildQuery('/students', { search: '.*' }));
  assert.equal(escapedWildcard.status, 200);
  assert.equal(escapedWildcard.body.meta.count, 0);
  assert.deepEqual(escapedWildcard.body.data.students, []);
});

test('filters by department and semester independently', async () => {
  const department = await request(
    buildQuery('/students', { department: 'Computer' }),
  );
  assert.equal(department.status, 200);
  assert.equal(department.body.meta.count, 3);
  assert.deepEqual(sortedNames(department), [
    'Dharmi Patel',
    'Dhruv Shah',
    'Regex (Test)',
  ]);

  const lowercaseDepartment = await request(
    buildQuery('/students', { department: 'computer' }),
  );
  assert.equal(lowercaseDepartment.status, 200);
  assert.equal(lowercaseDepartment.body.meta.count, 3);

  const mechanical = await request(
    buildQuery('/students', { department: 'Mechanical' }),
  );
  assert.equal(mechanical.status, 200);
  assert.deepEqual(sortedNames(mechanical), ['Meera Joshi']);

  const semester = await request(buildQuery('/students', { semester: 2 }));
  assert.equal(semester.status, 200);
  assert.equal(semester.body.meta.count, 2);
  assert.deepEqual(sortedNames(semester), ['Dharmi Patel', 'Dhruv Shah']);

  const singleSemester = await request(buildQuery('/students', { semester: 6 }));
  assert.equal(singleSemester.status, 200);
  assert.deepEqual(sortedNames(singleSemester), ['Regex (Test)']);
});

test('combines search, department, and semester filters and handles empty results', async () => {
  const combined = await request(
    buildQuery('/students', {
      search: 'Dharmi',
      department: 'Computer',
      semester: 2,
    }),
  );

  assert.equal(combined.status, 200);
  assert.equal(combined.body.meta.count, 1);
  assert.deepEqual(sortedNames(combined), ['Dharmi Patel']);

  const enrollmentCombined = await request(
    buildQuery('/students', {
      search: 'CS2024',
      department: 'Computer',
      semester: 2,
    }),
  );

  assert.equal(enrollmentCombined.status, 200);
  assert.deepEqual(sortedNames(enrollmentCombined), ['Dharmi Patel', 'Dhruv Shah']);

  const noResults = await request(
    buildQuery('/students', {
      search: 'Dharmi',
      department: 'Mechanical',
      semester: 2,
    }),
  );

  assert.equal(noResults.status, 200);
  assert.equal(noResults.body.success, true);
  assert.equal(noResults.body.meta.count, 0);
  assert.deepEqual(noResults.body.data.students, []);
});

test('rejects invalid search, department, and semester query parameters', async () => {
  const invalidSemesters = [0, 13, 'two', 2.5, ''];

  for (const semester of invalidSemesters) {
    const response = await request(buildQuery('/students', { semester }));

    assert.equal(response.status, 400, `expected 400 for semester ${semester}`);
    assert.equal(response.body.success, false);
    assert.ok(
      response.body.errors.includes('Semester must be an integer between 1 and 12'),
    );
  }

  const longSearch = await request(
    buildQuery('/students', { search: 'x'.repeat(101) }),
  );
  assert.equal(longSearch.status, 400);
  assert.ok(longSearch.body.errors.includes('Search cannot exceed 100 characters'));

  const longDepartment = await request(
    buildQuery('/students', { department: 'x'.repeat(101) }),
  );
  assert.equal(longDepartment.status, 400);
  assert.ok(
    longDepartment.body.errors.includes('Department cannot exceed 100 characters'),
  );
});

test('calculates dashboard totals from actual student records', async () => {
  const response = await request('/dashboard/stats');
  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.message, 'Dashboard statistics retrieved');

  const { stats } = response.body.data;
  assert.equal(stats.totalStudents, SEED_STUDENTS.length);
  assert.equal(stats.totalDepartments, 3);

  const departments = Object.fromEntries(
    stats.studentsByDepartment.map((item) => [item.department, item.count]),
  );
  assert.deepEqual(departments, {
    'Computer Engineering': 1,
    'Computer Science': 2,
    'Mechanical Engineering': 1,
  });

  const semesters = Object.fromEntries(
    stats.studentsBySemester.map((item) => [item.semester, item.count]),
  );
  assert.deepEqual(semesters, {
    2: 2,
    4: 1,
    6: 1,
  });
});

test('preserves authentication on search and dashboard endpoints', async () => {
  const searchWithoutToken = await request(
    buildQuery('/students', { search: 'Dharmi' }),
    { authToken: null },
  );
  assert.equal(searchWithoutToken.status, 401);
  assert.equal(searchWithoutToken.body.message, 'Authentication required');

  const dashboardWithoutToken = await request('/dashboard/stats', {
    authToken: null,
  });
  assert.equal(dashboardWithoutToken.status, 401);
  assert.equal(dashboardWithoutToken.body.message, 'Authentication required');
});

test('returns zeroed dashboard statistics when there are no students', async () => {
  await Student.deleteMany({});

  const response = await request('/dashboard/stats');
  assert.equal(response.status, 200);
  assert.deepEqual(response.body.data.stats, {
    totalStudents: 0,
    totalDepartments: 0,
    studentsByDepartment: [],
    studentsBySemester: [],
  });
});
