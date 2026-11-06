process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-only-jwt-secret-0123456789abcdef';
process.env.JWT_EXPIRES_IN = '1h';
process.env.MONGODB_URI = `mongodb://127.0.0.1:27017/student_management_events_test_${process.pid}_${Date.now()}`;

const { once } = require('node:events');
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

const app = require('../src/app');
const User = require('../src/models/User');
const Student = require('../src/models/Student');
const Event = require('../src/models/Event');
const { connectDB, disconnectDB } = require('../src/config/database');

let server;
let baseUrl;
let adminToken;
let studentToken;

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
  await Promise.all([User.init(), Student.init(), Event.init()]);

  server = app.listen(0);
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${server.address().port}/api/v1`;

  await User.create({
    name: 'Events Admin',
    email: 'events.admin@example.test',
    passwordHash: await bcrypt.hash('StrongPass123!', 12),
    role: 'admin',
  });

  const adminLogin = await request('/auth/login', {
    method: 'POST',
    body: { email: 'events.admin@example.test', password: 'StrongPass123!' },
  });
  assert.equal(adminLogin.status, 200);
  adminToken = adminLogin.body.data.token;

  const studentRegistration = await request('/auth/register', {
    method: 'POST',
    authToken: adminToken,
    body: {
      name: 'Events Student',
      email: 'events.student@example.test',
      password: 'StrongPass123!',
    },
  });
  assert.equal(studentRegistration.status, 201);
  studentToken = studentRegistration.body.data.token;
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

test('admin creates an event with category and default end date', async () => {
  const response = await request('/events', {
    method: 'POST',
    authToken: adminToken,
    body: {
      title: 'Midterm Exams',
      category: 'exam',
      startDate: '2026-11-10',
      startTime: '09:00',
      endTime: '12:00',
      description: 'All subjects',
    },
  });

  assert.equal(response.status, 201);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.event.category, 'exam');
  assert.equal(response.body.data.event.endDate.slice(0, 10), '2026-11-10');
  assert.equal(response.body.data.event.startTime, '09:00');
});

test('students cannot create events', async () => {
  const response = await request('/events', {
    method: 'POST',
    authToken: studentToken,
    body: { title: 'Sneaky Event', category: 'holiday', startDate: '2026-11-11' },
  });

  assert.equal(response.status, 403);
});

test('unauthenticated requests are rejected', async () => {
  const response = await request('/events');
  assert.equal(response.status, 401);
});

test('invalid category and bad dates are rejected', async () => {
  const badCategory = await request('/events', {
    method: 'POST',
    authToken: adminToken,
    body: { title: 'Bad Category', category: 'party', startDate: '2026-11-12' },
  });
  assert.equal(badCategory.status, 400);

  const badRange = await request('/events', {
    method: 'POST',
    authToken: adminToken,
    body: { title: 'Bad Range', category: 'exam', startDate: '2026-11-20', endDate: '2026-11-01' },
  });
  assert.equal(badRange.status, 400);
});

test('multiple events on the same date are all returned', async () => {
  await request('/events', {
    method: 'POST',
    authToken: adminToken,
    body: { title: 'Hackathon Day', category: 'hackathon', startDate: '2026-11-15' },
  });
  await request('/events', {
    method: 'POST',
    authToken: adminToken,
    body: { title: 'Workshop', category: 'college_events', startDate: '2026-11-15' },
  });

  const response = await request('/events?from=2026-11-15&to=2026-11-15', { authToken: adminToken });
  assert.equal(response.status, 200);
  assert.equal(response.body.meta.count, 2);
});

test('date-range filtering returns only overlapping events', async () => {
  await request('/events', {
    method: 'POST',
    authToken: adminToken,
    body: { title: 'December Orientation', category: 'orientation', startDate: '2026-12-05' },
  });

  const november = await request('/events?from=2026-11-01&to=2026-11-30', { authToken: adminToken });
  assert.equal(november.status, 200);
  const novemberTitles = november.body.data.events.map((event) => event.title);
  assert.equal(novemberTitles.includes('December Orientation'), false);
  assert.equal(novemberTitles.includes('Midterm Exams'), true);

  const december = await request('/events?from=2026-12-01&to=2026-12-31', { authToken: adminToken });
  assert.equal(december.status, 200);
  assert.equal(december.body.data.events.length, 1);
  assert.equal(december.body.data.events[0].title, 'December Orientation');
});

test('multi-day events are returned for every day they span', async () => {
  await request('/events', {
    method: 'POST',
    authToken: adminToken,
    body: { title: 'Tech Fest', category: 'college_events', startDate: '2026-11-22', endDate: '2026-11-24' },
  });

  const singleDay = await request('/events?from=2026-11-23&to=2026-11-23', { authToken: adminToken });
  assert.equal(singleDay.status, 200);
  assert.equal(singleDay.body.data.events.length, 1);
  assert.equal(singleDay.body.data.events[0].title, 'Tech Fest');
});

test('admin updates and deletes an event', async () => {
  const created = await request('/events', {
    method: 'POST',
    authToken: adminToken,
    body: { title: 'Original Title', category: 'holiday', startDate: '2026-11-28' },
  });
  const eventId = created.body.data.event._id;

  const updated = await request(`/events/${eventId}`, {
    method: 'PATCH',
    authToken: adminToken,
    body: { title: 'Updated Title', category: 'festival_celebration' },
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.data.event.title, 'Updated Title');
  assert.equal(updated.body.data.event.category, 'festival_celebration');

  const fetched = await request(`/events/${eventId}`, { authToken: adminToken });
  assert.equal(fetched.status, 200);
  assert.equal(fetched.body.data.event.title, 'Updated Title');

  const removed = await request(`/events/${eventId}`, { method: 'DELETE', authToken: adminToken });
  assert.equal(removed.status, 200);

  const missing = await request(`/events/${eventId}`, { authToken: adminToken });
  assert.equal(missing.status, 404);
});

test('students cannot update or delete events', async () => {
  const created = await request('/events', {
    method: 'POST',
    authToken: adminToken,
    body: { title: 'Protected Event', category: 'exam', startDate: '2026-11-29' },
  });
  const eventId = created.body.data.event._id;

  const patched = await request(`/events/${eventId}`, {
    method: 'PATCH',
    authToken: studentToken,
    body: { title: 'Hacked' },
  });
  assert.equal(patched.status, 403);

  const deleted = await request(`/events/${eventId}`, {
    method: 'DELETE',
    authToken: studentToken,
  });
  assert.equal(deleted.status, 403);
});
