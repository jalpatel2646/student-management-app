# Student Management System

A college-level Student Management System built with React Native (Expo) on the frontend and Node.js/Express with MongoDB Atlas on the backend. The repository has a working backend foundation, JWT authentication, student CRUD, student search and filtering, database-backed dashboard statistics, and an Expo Router client for authentication, dashboard statistics, and student management.

## Project Status

| Area | Status |
|---|---|
| Repository structure (frontend/backend separated) | Implemented |
| Root documentation and ignore rules | Implemented |
| Backend package configuration, environment template, health and auth server | Implemented and verified |
| Expo Router authentication and student management screens | Implemented; Metro bundle and Expo Doctor checks pass |
| Frontend device interaction and live API session testing | Pending device/emulator and configured backend |
| MongoDB Atlas connection via Mongoose | Implemented; live connection pending local credentials |
| User and Student Mongoose models | Implemented and verified |
| JWT registration, login, and current-user endpoint | Implemented and verified |
| Student CRUD API | Implemented and verified |
| Student search, department filtering, and semester filtering | Implemented and verified |
| Dashboard statistics API | Implemented and verified |
| Role-based authorization | Planned |
| Faculty, department, and course APIs | Planned |
| Attendance and results features | Planned |
| Role-specific mobile experiences | Planned |
| Automated test suites | Backend model, auth, student CRUD, search/filter, and dashboard tests implemented; frontend UI tests and broader API suites planned |
| Android APK via Expo EAS Build | Planned |

Everything marked **Planned** must not be assumed to work. The backend has been installed and checked against its health, authentication, student CRUD, search/filter, and dashboard endpoints. Integration tests run against isolated local MongoDB test databases, which are dropped after each run. The live Atlas connection has not been tested because no local `backend/.env` exists, and no application records have been written to Atlas. Frontend dependencies are installed, and Android Metro export plus Expo Doctor checks pass. The app has not been interaction-tested on an emulator or physical device, and the frontend has not completed a live session against a running backend.

## Planned Features

- Role-based authorization for Admin, Faculty, and Student accounts. JWT registration and login are implemented, but student CRUD is currently restricted only to authenticated users.
- Admin management of faculty, departments, courses, and enrollments. Basic student CRUD exists.
- Faculty attendance marking and marks entry for assigned courses.
- Faculty and student-specific dashboards with profile, attendance, and results. The current mobile dashboard shows database-backed student directory statistics for any authenticated user.
- Server-side validation and centralized error handling for all remaining APIs. Authentication and student CRUD validation are implemented.
- Android APK delivery through Expo EAS Build.

Out of scope for the first release: fees, timetables, file uploads, notifications, and push messaging.

## Technology Stack

| Layer | Technology | Version |
|---|---|---|
| Mobile | React Native | 0.88.1 |
| Mobile | React | 19.3.0 |
| Mobile | Expo SDK | ~58.0.22 |
| Mobile | Expo Router | ~58.0.29 |
| Language | JavaScript (no TypeScript source) | - |
| Backend | Node.js | >= 22.13 |
| Backend | Express | ^5.3.0 |
| Backend | Mongoose | ^9.11.4 |
| Database | MongoDB Atlas | Cloud (only application database) |
| Auth | jsonwebtoken, bcryptjs | ^9.0.3, ^3.0.3 |
| Mobile auth storage | expo-secure-store | ~58.0.2 |
| Validation | express-validator | ^7.3.2 |
| Build | Expo EAS Build | eas-cli 25.x |

No SQL database, PostgreSQL, MySQL, or Prisma is used or permitted.

## Folder Structure

```
student-management-app/
├── .gitignore
├── README.md
├── AGENTS.md
├── frontend/
│   ├── app/
│   │   ├── _layout.js          root providers and navigation stack
│   │   ├── index.js            authenticated/guest entry redirect
│   │   ├── +not-found.js       404 route
│   │   ├── (auth)/
│   │   │   ├── _layout.js      guest-only auth stack
│   │   │   ├── login.js        login screen
│   │   │   └── register.js     registration screen
│   │   └── (app)/
│   │       ├── _layout.js      protected app stack
│   │       ├── dashboard.js    statistics dashboard
│   │       └── students/
│   │           ├── index.js    searchable and filterable student list
│   │           ├── new.js      add-student form
│   │           └── [id]/
│   │               ├── index.js student details and deletion
│   │               └── edit.js  edit-student form
│   ├── components/             shared forms, cards, states, and controls
│   ├── constants/
│   │   └── theme.js            colors, spacing, typography, shadows
│   ├── contexts/
│   │   ├── AuthContext.js      secure session lifecycle and auth actions
│   │   └── NoticeContext.js    global success and error notices
│   ├── hooks/
│   │   └── useDebouncedValue.js deferred filter input updates
│   ├── services/
│   │   ├── api.js              fetch wrapper, timeouts, token, and errors
│   │   ├── apiConfig.js        development and environment API URL resolution
│   │   ├── authService.js      registration, login, and current-user calls
│   │   ├── dashboardService.js dashboard statistics calls
│   │   ├── studentService.js   student CRUD, search, and filter calls
│   │   └── tokenStorage.js     SecureStore token and user persistence
│   ├── assets/                 app images and fonts
│   ├── app.json
│   ├── package.json
│   └── .env.example
└── backend/
    ├── src/
    │   ├── app.js              Express app, health, auth, dashboard, and student route wiring
    │   ├── config/
    │   │   ├── database.js      reusable Mongoose connection module
    │   │   └── env.js           environment loading and exports
    │   ├── controllers/
    │   │   ├── authController.js registration, login, and current-user responses
    │   │   ├── dashboardController.js dashboard statistics responses
    │   │   └── studentController.js student CRUD responses
    │   ├── middleware/
    │   │   ├── auth.js          Bearer token authentication
    │   │   ├── authValidation.js registration and login validation rules
    │   │   ├── errorHandler.js duplicate-key, validation, and HTTP error responses
    │   │   ├── notFound.js     404 responses
    │   │   ├── studentValidation.js student body, query, and ObjectId validation
    │   │   └── validation.js   express-validator result handling
    │   ├── models/
    │   │   ├── User.js         user schema (name, email, password hash, role)
    │   │   └── Student.js      student schema (student profile and enrollment)
    │   ├── routes/
    │   │   ├── authRoutes.js   authentication route definitions
    │   │   ├── dashboardRoutes.js dashboard statistics route definitions
    │   │   └── studentRoutes.js student CRUD route definitions
    │   ├── services/
    │   │   ├── authService.js  registration, login, hashing, and token issuance
    │   │   ├── dashboardService.js MongoDB aggregation for dashboard statistics
    │   │   └── studentService.js student CRUD, search, and filter database operations
    │   └── utils/
    │       ├── HttpError.js    HTTP-aware application errors
    │       ├── studentFields.js student writable field list
    │       └── token.js        JWT signing, verification, and config checks
    ├── test/
    │   ├── auth.test.js        authentication integration tests
    │   ├── models.test.js      schema, validation, index, and error tests
    │   ├── search-dashboard.test.js search, filter, and dashboard integration tests
    │   └── students.test.js    student CRUD integration tests
    ├── server.js               HTTP bootstrap (connects to MongoDB before listening)
    ├── package.json
    ├── package-lock.json
    └── .env.example
```

Directories containing only `.gitkeep` are reserved for upcoming approved phases.

## Prerequisites

Verified on the development machine:

- Node.js v22.20.0 (Expo SDK 58 requires ^22.13.0, ^24.3.0, ^26.0.0, or >= 27.0.0)
- npm 10.9.3
- Git 2.50.1

Required for later phases:

- Expo Go (SDK 58) or an Android emulator/device
- MongoDB Atlas account and cluster (backend)
- GitHub account (repository hosting)
- Expo account and `eas-cli` (APK builds; `eas-cli` 25.0.0 is installed globally)

## Installation

Backend and frontend dependencies are installed on the development machine. On a fresh clone, install each package separately:

```powershell
cd backend
npm install

cd ../frontend
npm install
```

## Environment Configuration

Secrets are never committed. Each package owns its own environment file.

Backend:

```powershell
cd backend
Copy-Item .env.example .env
```

| Variable | Purpose | Used now |
|---|---|---|
| `NODE_ENV` | `development`, `production`, or `test` | Yes |
| `PORT` | API port (default `5000`) | Yes |
| `CORS_ORIGIN` | Allowed origin, `*` in development | Yes |
| `MONGODB_URI` | MongoDB Atlas connection string | Yes |
| `JWT_SECRET` | Random signing secret, at least 32 characters | Yes |
| `JWT_EXPIRES_IN` | Token lifetime with a unit, for example `7d` or `1h` | Yes |

Generate a local JWT secret, then paste the output into `backend/.env`. Never reuse or commit it:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Frontend:

```powershell
cd frontend
Copy-Item .env.example .env
```

| Variable | Purpose |
|---|---|
| `EXPO_PUBLIC_API_URL` | Backend API base URL, including `/api/v1` |

MongoDB Atlas setup for the backend `.env`:

1. Create a free Atlas account and deploy a cluster.
2. Create a database user with a strong password (Database Access).
3. Add your current IP address to Network Access; use `0.0.0.0/0` only if a fixed IP is unavailable.
4. Copy the driver connection string from Atlas (Connect > Drivers), choose the Node.js driver, and replace `<password>` with the database user password.
5. Paste the string into `backend/.env` as `MONGODB_URI`, URL-encoding special characters in the password.
6. Keep `backend/.env` local. Never commit it or paste the string into source, docs, or chat.

Automatic index creation is disabled in production. Ensure the unique `email` and `enrollmentNumber` indexes are created during deployment before relying on duplicate protection.

`EXPO_PUBLIC_*` values are embedded in the JavaScript bundle and are public. Never put secrets in the frontend.

API URL guidance:

- Android emulator: `http://10.0.2.2:5000/api/v1`
- iOS simulator: `http://localhost:5000/api/v1`
- Physical device on the same network: `http://<your-computer-LAN-IP>:5000/api/v1`
- Production: an HTTPS endpoint

If `EXPO_PUBLIC_API_URL` is omitted, the app derives the development host from the Expo dev server and falls back to the Android emulator address. Set the variable explicitly when using a tunnel, a different backend port, or a host that cannot be inferred. Do not use `localhost` from a physical phone unless that address is reachable from the phone.

## Running the Project

Backend (health, authentication, student CRUD/search, and dashboard routes; requires `npm install` and a configured `backend/.env` first):

```powershell
cd backend
npm run dev
```

The server validates `JWT_SECRET`, connects to MongoDB Atlas, and only then starts listening. Startup aborts if the JWT configuration or database connection fails. Verify with `GET http://localhost:5000/api/v1/health`. An unversioned alias is also available at `GET http://localhost:5000/api/health`.

## Authentication API

Base path: `/api/v1/auth`. All responses use the standard success/error envelope.

### `POST /api/v1/auth/register`

Public. Creates a user with the `student` role. Any client-supplied role is ignored.

```json
{
  "name": "Example Student",
  "email": "student@example.com",
  "password": "ChangeMe123!"
}
```

- `name`: 2–100 characters.
- `email`: valid address, normalized to lowercase, unique.
- `password`: at least 8 characters and no more than 72 bytes.

Returns `201` with `data.user` and `data.token`. Returns `400` for invalid input and `409` when the email is already registered. Passwords are stored only as bcrypt hashes.

### `POST /api/v1/auth/login`

Public. Accepts `email` and `password`. Returns `200` with `data.user` and `data.token`. Invalid credentials return `401` with the same message whether the email exists or not.

### `GET /api/v1/auth/me`

Private. Requires `Authorization: Bearer <token>` and returns the authenticated user in `data.user`. Returns `401` when the token is missing, malformed, expired, invalidly signed, or belongs to a deleted user.

JWTs are signed with HS256, include only the user ID subject, and expire according to `JWT_EXPIRES_IN`. Authorization data such as role is loaded from the database, never trusted from the request body or token.

## Student API

Base path: `/api/v1/students`. Every endpoint requires `Authorization: Bearer <token>`. Responses use the standard envelope. Role-based restrictions are not yet applied, so any authenticated user can call these endpoints until role authorization is implemented.

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/v1/students` | Create a student |
| `GET` | `/api/v1/students` | Retrieve students, optionally filtered |
| `GET` | `/api/v1/students/:id` | Retrieve one student |
| `PATCH` | `/api/v1/students/:id` | Partially update a student |
| `DELETE` | `/api/v1/students/:id` | Delete a student |

### Search and filters

`GET /api/v1/students` accepts these optional query parameters:

| Parameter | Behavior |
|---|---|
| `search` | Case-insensitive partial match against student name or enrollment number. Maximum 100 characters. |
| `department` | Case-insensitive partial match against department. Maximum 100 characters. |
| `semester` | Integer from 1 to 12. |

All provided parameters are combined with AND. Results remain sorted newest first, and `meta.count` reports the number of matches. Regex metacharacters in `search` and `department` are escaped and treated literally. Invalid query values return `400`; no matches return `200` with an empty `data.students` array and `meta.count` of `0`.

```text
GET /api/v1/students?search=Dharmi
GET /api/v1/students?department=Computer
GET /api/v1/students?semester=2
GET /api/v1/students?search=Dharmi&department=Computer&semester=2
```

Writable fields:

```json
{
  "name": "Example Student",
  "enrollmentNumber": "CS2024001",
  "email": "student@example.com",
  "phone": "+919876543210",
  "department": "Computer Science",
  "semester": 3
}
```

- `name`: 2–100 characters.
- `enrollmentNumber`: 3–30 characters, normalized to uppercase, unique.
- `email`: valid address, normalized to lowercase, unique.
- `phone`: 7–15 digits with an optional leading `+`.
- `department`: 2–100 characters.
- `semester`: integer from 1 to 12.

At least one writable field is required for `PATCH`. Server-managed or unknown fields such as `_id`, `createdAt`, `updatedAt`, `__v`, and `role` are rejected with `400`. Duplicate email or enrollment values return `409`. Invalid ObjectIds return `400`; missing students return `404`; missing or invalid authentication returns `401`.

Successful responses use `201` for creation and `200` for reads, updates, and deletes. Deletion returns the deleted ID in `data.id`.

## Dashboard API

### `GET /api/v1/dashboard/stats`

Private. Requires `Authorization: Bearer <token>`. Calculates all values from student records in MongoDB; no statistics are hardcoded.

```json
{
  "success": true,
  "message": "Dashboard statistics retrieved",
  "data": {
    "stats": {
      "totalStudents": 4,
      "totalDepartments": 3,
      "studentsByDepartment": [
        { "department": "Computer Engineering", "count": 1 },
        { "department": "Computer Science", "count": 2 },
        { "department": "Mechanical Engineering", "count": 1 }
      ],
      "studentsBySemester": [
        { "semester": 2, "count": 2 },
        { "semester": 4, "count": 1 },
        { "semester": 6, "count": 1 }
      ]
    }
  },
  "meta": {}
}
```

The endpoint uses one MongoDB aggregation with `$facet` to compute totals in a single round trip. An empty students collection returns zero totals and empty breakdown arrays. Database failures flow through the centralized error handler and return `500`. Role-based restrictions are not yet applied, so any authenticated user can access the endpoint.

Frontend (requires `npm install`, a configured `frontend/.env`, and a running backend):

```powershell
cd frontend
npm start
```

Or launch directly on Android with `npm run android`. Scan the development QR code with Expo Go SDK 58, or use an Android emulator.

### Implemented Mobile Screens

- Route guard redirects authenticated users to the dashboard and guests to login.
- Login and registration forms validate input, show API errors, and persist the returned JWT and basic user profile in SecureStore.
- Dashboard loads totals and department/semester breakdowns from `GET /api/v1/dashboard/stats`, supports pull-to-refresh, and links to student actions.
- Student list calls the real search/filter API with debounced name or enrollment search, department search, and semester filtering.
- Student details show the full profile and support confirmed deletion.
- Add and edit screens share client validation and submit to the student CRUD API.
- Loading, error, empty, and success states are provided across data screens. A global 401 response clears the session and returns the user to login.
- Authentication is required for all app screens, but role-specific permissions and experiences are not implemented.

## Testing

Backend tests use the Node.js built-in test runner:

```powershell
cd backend
npm test
```

The model test suite verifies schema fields, validation rules, unique index declarations, password-hash exclusion, and duplicate-key/validation error responses. It runs without a database connection.

The authentication integration suite starts the Express app and tests registration, duplicate registration, invalid input, valid and invalid login, password hashing, token issuance, token signature/expiry checks, and the protected current-user endpoint.

The student CRUD integration suite tests creation, listing, retrieval, updates, deletion, invalid ObjectIds, nonexistent records, invalid input, forbidden fields, duplicate enrollment numbers and emails, and unauthenticated or invalid-token requests on every route.

The search and dashboard integration suite tests name and enrollment search, case-insensitive matching, regex escaping, department filtering, semester filtering, combined filters, empty results, invalid query parameters, dashboard totals and breakdowns from seeded database records, zeroed statistics for an empty collection, and authentication on the search and dashboard routes.

All integration suites use isolated local MongoDB test databases at `mongodb://127.0.0.1:27017` with unique names and drop only those test databases afterward; local MongoDB must be running. They do not connect to Atlas. The current suite contains 28 tests: 7 model tests, 6 authentication tests, 8 student CRUD tests, and 7 search/dashboard tests.

The live Atlas connection and actual Atlas index creation remain untested because no local `backend/.env` exists. Broader API integration tests will be added with future features.

Frontend automated UI tests are not configured. The following static and bundle checks pass:

```powershell
cd frontend
npx expo install --check
npx expo-doctor
npx expo export --platform android
```

`expo-doctor` passes all 20 checks, the dependency check reports no version issues, and Metro exports the Android bundle successfully. These checks do not replace interaction testing. Login, secure-session restoration, navigation, forms, deletion confirmation, loading/error rendering, and live API behavior still require an emulator or physical device connected to a configured backend.

## GitHub and Android Delivery Goals

- Keep the repository on GitHub with a clean history and no committed secrets.
- Use the `main` branch as the integration branch.
- Build a preview Android APK with Expo EAS Build once the application features and backend deployment are complete.
- Distribute the APK for internal testing only; store credentials in EAS, never in Git.

## Non-Negotiable Constraints

- MongoDB Atlas is the only application database.
- Frontend and backend remain separate directories with separate dependencies.
- The mobile app never connects to the database directly.
- All private endpoints require a valid JWT.
- All incoming data is validated on the server.
