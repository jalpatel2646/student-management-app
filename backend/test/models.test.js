const test = require('node:test');
const assert = require('node:assert/strict');

const User = require('../src/models/User');
const Student = require('../src/models/Student');
const errorHandler = require('../src/middleware/errorHandler');

const BCRYPT_HASH = `$2b$10$${'a'.repeat(53)}`;

function createUser(overrides = {}) {
  return new User({
    name: 'Test User',
    email: 'user@example.test',
    passwordHash: BCRYPT_HASH,
    role: 'student',
    ...overrides,
  });
}

function createStudent(overrides = {}) {
  return new Student({
    name: 'Test Student',
    enrollmentNumber: 'CS2024001',
    email: 'student@example.test',
    phone: '+919876543210',
    department: 'Computer Science',
    semester: 3,
    ...overrides,
  });
}

function callErrorHandler(error) {
  const response = { statusCode: null, body: null };
  const res = {
    status(code) {
      response.statusCode = code;
      return res;
    },
    json(body) {
      response.body = body;
      return res;
    },
  };

  errorHandler(error, {}, res, () => {});
  return response;
}

async function getValidationErrors(document) {
  try {
    await document.validate();
    return null;
  } catch (error) {
    return error.errors;
  }
}

test('User schema defines the approved fields and indexes', () => {
  assert.equal(User.modelName, 'User');
  assert.equal(User.schema.path('name').instance, 'String');
  assert.equal(User.schema.path('email').options.unique, true);
  assert.equal(User.schema.path('passwordHash').instance, 'String');
  assert.equal(User.schema.path('passwordHash').options.select, false);
  assert.deepEqual(User.schema.path('role').enumValues, ['admin', 'faculty', 'student']);
  assert.equal(User.schema.options.timestamps, true);
  assert.ok(User.schema.path('createdAt'));
  assert.ok(User.schema.path('updatedAt'));

  const emailIndex = User.schema.indexes().find(([fields]) => fields.email === 1);
  assert.ok(emailIndex);
  assert.equal(emailIndex[1].unique, true);
});

test('User requires valid values and rejects plaintext passwords', async () => {
  assert.equal(await getValidationErrors(createUser()), null);

  const missingFieldErrors = await getValidationErrors(new User({}));
  assert.ok(missingFieldErrors.name);
  assert.ok(missingFieldErrors.email);
  assert.ok(missingFieldErrors.passwordHash);

  const plaintextErrors = await getValidationErrors(createUser({ passwordHash: 'plain-text-password' }));
  assert.ok(plaintextErrors.passwordHash);

  const roleErrors = await getValidationErrors(createUser({ role: 'superadmin' }));
  assert.ok(roleErrors.role);

  const emailErrors = await getValidationErrors(createUser({ email: 'not-an-email' }));
  assert.ok(emailErrors.email);
});

test('User serialization excludes the password hash', () => {
  const user = createUser();
  const serialized = user.toJSON();

  assert.equal(user.passwordHash, BCRYPT_HASH);
  assert.equal(serialized.passwordHash, undefined);
  assert.equal(JSON.stringify(user).includes(BCRYPT_HASH), false);
});

test('Student schema defines the approved fields and indexes', () => {
  assert.equal(Student.modelName, 'Student');
  assert.equal(Student.schema.path('name').instance, 'String');
  assert.equal(Student.schema.path('enrollmentNumber').options.unique, true);
  assert.equal(Student.schema.path('email').options.unique, true);
  assert.equal(Student.schema.path('phone').instance, 'String');
  assert.equal(Student.schema.path('department').instance, 'String');
  assert.equal(Student.schema.path('semester').instance, 'Number');
  assert.equal(Student.schema.options.timestamps, true);
  assert.ok(Student.schema.path('createdAt'));
  assert.ok(Student.schema.path('updatedAt'));

  const indexes = Student.schema.indexes();
  const enrollmentIndex = indexes.find(([fields]) => fields.enrollmentNumber === 1);
  const emailIndex = indexes.find(([fields]) => fields.email === 1);

  assert.ok(enrollmentIndex);
  assert.ok(emailIndex);
  assert.equal(enrollmentIndex[1].unique, true);
  assert.equal(emailIndex[1].unique, true);
});

test('Student applies field validation rules', async () => {
  assert.equal(await getValidationErrors(createStudent()), null);

  const missingFieldErrors = await getValidationErrors(new Student({}));
  assert.ok(missingFieldErrors.name);
  assert.ok(missingFieldErrors.enrollmentNumber);
  assert.ok(missingFieldErrors.email);
  assert.ok(missingFieldErrors.phone);
  assert.ok(missingFieldErrors.department);
  assert.ok(missingFieldErrors.semester);

  assert.ok((await getValidationErrors(createStudent({ semester: 0 }))).semester);
  assert.ok((await getValidationErrors(createStudent({ semester: 13 }))).semester);
  assert.ok((await getValidationErrors(createStudent({ semester: 2.5 }))).semester);
  assert.ok((await getValidationErrors(createStudent({ phone: 'call-me' }))).phone);
  assert.ok((await getValidationErrors(createStudent({ enrollmentNumber: '!!' }))).enrollmentNumber);
  assert.ok((await getValidationErrors(createStudent({ email: 'invalid' }))).email);
});

test('Duplicate-key errors become 409 responses without exposing values', () => {
  const response = callErrorHandler({
    code: 11000,
    keyValue: { email: 'taken@example.test' },
  });

  assert.equal(response.statusCode, 409);
  assert.equal(response.body.success, false);
  assert.equal(response.body.message, 'A record with the same email already exists');
  assert.deepEqual(response.body.errors, []);
  assert.equal(response.body.message.includes('taken@example.test'), false);

  const enrollmentResponse = callErrorHandler({
    code: 11000,
    keyValue: { enrollmentNumber: 'CS2024001' },
  });

  assert.equal(enrollmentResponse.statusCode, 409);
  assert.equal(
    enrollmentResponse.body.message,
    'A record with the same enrollment number already exists',
  );

  const keyPatternResponse = callErrorHandler({
    code: 11000,
    keyPattern: { enrollmentNumber: 1 },
  });

  assert.equal(keyPatternResponse.statusCode, 409);
  assert.equal(
    keyPatternResponse.body.message,
    'A record with the same enrollment number already exists',
  );
});

test('Model validation errors become 400 responses', async () => {
  let validationError;

  try {
    await createStudent({ semester: 0 }).validate();
  } catch (error) {
    validationError = error;
  }

  const response = callErrorHandler(validationError);

  assert.equal(response.statusCode, 400);
  assert.equal(response.body.success, false);
  assert.equal(response.body.message, 'Validation failed');
  assert.ok(response.body.errors.length > 0);
});
