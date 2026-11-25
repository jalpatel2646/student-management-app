# Student Management System

A college-level Student Management System built with React Native (Expo) on the frontend and Node.js/Express with MongoDB Atlas on the backend. The application supports three user roles — Admin, Faculty, and Student — with role-based authorization, JWT authentication, full student CRUD, department/faculty/course/enrollment management, attendance tracking, results and transcripts, event calendar, leave management, and an Expo Router client with role-aware tabs and screens.

## Project Status

| Area | Status |
|---|---|
| Repository structure (frontend/backend separated) | Implemented |
| Root documentation and ignore rules | Implemented |
| Backend package configuration, environment template, health and auth server | Implemented |
| Expo Router authentication and student management screens | Implemented |
| MongoDB Atlas connection via Mongoose | Implemented |
| User and Student Mongoose models | Implemented |
| JWT registration, login, current-user, profile, and password change | Implemented |
| Role-based authorization middleware | Implemented |
| Student CRUD API | Implemented |
| Student search, department filtering, and semester filtering | Implemented |
| Dashboard statistics API (student + admin) | Implemented |
| Department, faculty, and course APIs | Implemented |
| Enrollment management API | Implemented |
| Attendance tracking API | Implemented |
| Results and transcripts API | Implemented |
| Event management and calendar API | Implemented |
| Leave management API | Implemented |
| User management API (admin) | Implemented |
| Frontend: Dashboard, Students, Attendance, Calendar, Results, Profile, Admin tabs | Implemented |
| Frontend: nested student routes (new, details, edit) | Implemented |
| Frontend: role-aware tab navigation and dashboard views | Implemented |
| Android APK via Expo EAS Build | Planned |
| Automated test suites | Not configured |

The backend has been installed and wired against all implemented routes. Startup validates JWT configuration, connects to MongoDB, and only then listens. Frontend dependencies are installed, and Expo static/bundle checks (`expo-doctor`, `expo install --check`, Android Metro export) pass. The app has not been interaction-tested on an emulator or physical device, and the frontend has not completed a live session against a running backend. No automated test suite is configured.

## Planned Features

- Android APK delivery through Expo EAS Build.
- Automated backend and frontend test suites.
- Pagination for list endpoints (currently returns all matches).

Out of scope for the first release: fees, timetables, file uploads beyond base64 avatar, notifications, and push messaging.

## Technology Stack

| Layer | Technology | Version |
|---|---|---|
| Mobile | React Native | 0.88.1 |
| Mobile | React | 19.3.0 |
| Mobile framework | Expo SDK | ~58.0.26 |
| Mobile routing | Expo Router | ~58.0.32 |
| Language | JavaScript (no TypeScript source) | - |
| Backend | Node.js | >= 22.13.0 |
| Backend | Express | ^5.3.0 |
| Backend | Mongoose | ^9.11.4 |
| Database | MongoDB Atlas | Cloud (only application database) |
| Auth | jsonwebtoken, bcryptjs | ^9.0.3, ^3.0.3 |
| Validation | express-validator | ^7.3.2 |
| Mobile auth storage | expo-secure-store | ~58.0.3 |
| Mobile image picker | expo-image-picker | ~58.0.10 |
| Build | Expo EAS Build | eas-cli 25.x |

No SQL database, PostgreSQL, MySQL, or Prisma is used or permitted.

## Folder Structure

```
student-management-app/
├── .gitignore
├── AGENTS.md
├── PRD.md
├── README.md
├── frontend/
│   ├── app/
│   │   ├── _layout.js              root providers and navigation stack
│   │   ├── index.js                authenticated/guest entry redirect
│   │   ├── +not-found.js           404 route
│   │   ├── (auth)/
│   │   │   ├── _layout.js          guest-only auth stack
│   │   │   ├── login.js            login screen
│   │   │   └── register.js         registration screen
│   │   └── (app)/
│   │       ├── _layout.js          protected tab stack (role-aware)
│   │       ├── dashboard.js        role-aware dashboard
│   │       ├── attendance.js       attendance marking, history, summary
│   │       ├── calendar.js         monthly calendar, events, leaves
│   │       ├── results.js          record marks, results, transcript
│   │       ├── profile.js          profile, avatar upload, password change, sign-out
│   │       ├── admin.js            department/faculty/course/enrollment management
│   │       └── students/
│   │           ├── index.js        searchable and filterable student list
│   │           ├── new.js          add-student form
│   │           └── [id]/
│   │               ├── index.js    student details and deletion
│   │               └── edit.js     edit-student form
│   ├── components/                 shared UI (Screen, Card, Button, FormField, etc.)
│   ├── constants/
│   │   ├── theme.js                colors, spacing, typography, shadows
│   │   └── eventCategories.js      20 event categories, leave reasons, status colors
│   ├── contexts/
│   │   ├── AuthContext.js          secure session lifecycle and auth actions
│   │   └── NoticeContext.js        global success and error notices
│   ├── hooks/
│   │   └── useDebouncedValue.js    deferred filter input updates
│   ├── services/
│   │   ├── api.js                  fetch wrapper, timeouts, token, and errors
│   │   ├── apiConfig.js            development and environment API URL resolution
│   │   ├── authService.js          registration, login, current-user, profile, password
│   │   ├── dashboardService.js     student dashboard statistics calls
│   │   ├── adminDashboardService.js admin dashboard statistics calls
│   │   ├── studentService.js       student CRUD, search, and filter calls
│   │   ├── departmentService.js    department CRUD calls
│   │   ├── facultyService.js       faculty CRUD calls
│   │   ├── courseService.js        course CRUD calls
│   │   ├── enrollmentService.js    enrollment CRUD calls
│   │   ├── attendanceService.js    attendance marking and retrieval calls
│   │   ├── resultService.js        results recording and transcript calls
│   │   ├── eventService.js         event CRUD calls
│   │   ├── leaveService.js         leave application and review calls
│   │   ├── userService.js          user management calls
│   │   └── tokenStorage.js         SecureStore token and user persistence
│   ├── assets/                     app images and fonts
│   ├── app.json
│   ├── package.json
│   └── .env.example
└── backend/
    ├── src/
    │   ├── app.js                  Express app, health check, and route wiring
    │   ├── config/
    │   │   ├── database.js         reusable Mongoose connection module
    │   │   └── env.js              environment loading and exports
    │   ├── controllers/
    │   │   ├── authController.js          registration, login, me, profile, password
    │   │   ├── dashboardController.js     student dashboard statistics
    │   │   ├── adminDashboardController.js admin dashboard statistics
    │   │   ├── studentController.js       student CRUD
    │   │   ├── departmentController.js    department CRUD
    │   │   ├── facultyController.js       faculty CRUD
    │   │   ├── courseController.js        course CRUD
    │   │   ├── enrollmentController.js    enrollment CRUD
    │   │   ├── attendanceController.js    attendance marking and retrieval
    │   │   ├── resultController.js        results recording and transcript
    │   │   ├── eventController.js         event CRUD
    │   │   ├── leaveController.js         leave application and review
    │   │   └── userController.js          user management
    │   ├── middleware/
    │   │   ├── auth.js            Bearer token authentication
    │   │   ├── authorize.js       role-based authorization (403 for unauthorized roles)
    │   │   ├── authValidation.js  registration, login, profile, password validation
    │   │   ├── studentValidation.js student body, query, and ObjectId validation
    │   │   ├── departmentValidation.js department validation
    │   │   ├── facultyValidation.js faculty validation
    │   │   ├── courseValidation.js course validation
    │   │   ├── enrollmentValidation.js enrollment validation
    │   │   ├── attendanceValidation.js attendance validation
    │   │   ├── resultValidation.js result validation
    │   │   ├── eventValidation.js event validation
    │   │   ├── leaveValidation.js leave validation
    │   │   ├── userValidation.js user validation
    │   │   ├── validation.js      express-validator result handling
    │   │   ├── errorHandler.js    duplicate-key, validation, and HTTP error responses
    │   │   └── notFound.js        404 responses
    │   ├── models/
    │   │   ├── User.js         user schema (name, email, password hash, role, avatar)
    │   │   ├── Student.js      student schema (student profile and enrollment)
    │   │   ├── Department.js   department schema (name, description)
    │   │   ├── Faculty.js      faculty schema (name, email, department, designation, phone, user)
    │   │   ├── Course.js       course schema (name, code, department, faculty, credits, semester)
    │   │   ├── Enrollment.js   enrollment schema (student, course, status)
    │   │   ├── Attendance.js   attendance schema (student, course, date, status, markedBy)
    │   │   ├── Result.js       result schema (student, course, marks, totalMarks, grade, semester, examType, recordedBy)
    │   │   ├── Event.js        event schema (title, description, category, dates, times, createdBy)
    │   │   └── Leave.js        leave schema (student, reason, dates, note, status, reviewedBy)
    │   ├── routes/
    │   │   ├── authRoutes.js           authentication route definitions
    │   │   ├── dashboardRoutes.js      dashboard statistics route definitions
    │   │   ├── adminDashboardRoutes.js admin dashboard route definitions
    │   │   ├── studentRoutes.js        student CRUD route definitions
    │   │   ├── departmentRoutes.js     department CRUD route definitions
    │   │   ├── facultyRoutes.js        faculty CRUD route definitions
    │   │   ├── courseRoutes.js         course CRUD route definitions
    │   │   ├── enrollmentRoutes.js     enrollment CRUD route definitions
    │   │   ├── attendanceRoutes.js     attendance route definitions
    │   │   ├── resultRoutes.js         results route definitions
    │   │   ├── eventRoutes.js          event CRUD route definitions
    │   │   ├── leaveRoutes.js          leave route definitions
    │   │   └── userRoutes.js           user management route definitions
    │   ├── services/
    │   │   ├── authService.js           registration, login, hashing, token issuance
    │   │   ├── dashboardService.js      MongoDB aggregation for student dashboard statistics
    │   │   ├── adminDashboardService.js admin dashboard statistics (user counts by role)
    │   │   ├── studentService.js        student CRUD, search, and filter database operations
    │   │   ├── departmentService.js     department database operations
    │   │   ├── facultyService.js        faculty database operations
    │   │   ├── courseService.js         course database operations
    │   │   ├── enrollmentService.js     enrollment database operations
    │   │   ├── attendanceService.js     attendance database operations
    │   │   ├── resultService.js         results database operations
    │   │   ├── eventService.js          event database operations
    │   │   ├── leaveService.js          leave database operations
    │   │   └── userService.js           user management database operations
    │   ├── scripts/
    │   │   └── createAdmin.js           seed an admin user
    │   └── utils/
    │       ├── HttpError.js     HTTP-aware application errors
    │       ├── studentFields.js student writable field list
    │       └── token.js         JWT signing, verification, and config checks
    ├── test/                          (reserved; no tests configured yet)
    ├── server.js              HTTP bootstrap (connects to MongoDB before listening)
    ├── package.json
    ├── package-lock.json
    ├── .env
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

Backend (all routes; requires `npm install` and a configured `backend/.env` first):

```powershell
cd backend
npm run dev
```

The server validates `JWT_SECRET`, connects to MongoDB Atlas, and only then starts listening. Startup aborts if the JWT configuration or database connection fails. Verify with `GET http://localhost:5000/api/v1/health`. An unversioned alias is also available at `GET http://localhost:5000/api/health`.

Seed an initial admin user (optional, for role-based access):

```powershell
cd backend
npm run create-admin
```

Frontend (requires `npm install`, a configured `frontend/.env`, and a running backend):

```powershell
cd frontend
npm start
```

Or launch directly on Android with `npm run android`. Scan the development QR code with Expo Go SDK 58, or use an Android emulator.

## Authentication API

Base path: `/api/v1/auth`. All responses use the standard success/error envelope.

### `POST /api/v1/auth/register`

Private. Requires `Authorization: Bearer <token>` with the `admin` role. Creates a user with `name`, `email`, and `password`; any client-supplied role is ignored and defaults to `student`.

```json
{
  "name": "Example Student",
  "email": "student@example.com",
  "password": "ChangeMe123!"
}
```

- `name`: 2–100 characters.
- `email`: valid address, normalized to lowercase, unique.
- `password`: at least 6 characters and no more than 72 bytes.

Returns `201` with `data.user` and `data.token`. Returns `400` for invalid input, `401` when unauthenticated, `403` when the caller is not an admin, and `409` when the email is already registered. Passwords are stored only as bcrypt hashes.

### `POST /api/v1/auth/login`

Public. Accepts `email` and `password`. Returns `200` with `data.user` and `data.token`. Invalid credentials return `401` with the same message whether the email exists or not.

### `GET /api/v1/auth/me`

Private. Requires `Authorization: Bearer <token>` and returns the authenticated user in `data.user`. Returns `401` when the token is missing, malformed, expired, invalidly signed, or belongs to a deleted user.

### `PATCH /api/v1/auth/profile`

Private. Requires `Authorization: Bearer <token>`. Updates the authenticated user's name, email, and/or avatar (base64 data URI). Returns the updated user in `data.user`.

### `PATCH /api/v1/auth/password`

Private. Requires `Authorization: Bearer <token>`. Changes the authenticated user's password after verifying the current password. Returns `200` on success.

JWTs are signed with HS256, include only the user ID subject, and expire according to `JWT_EXPIRES_IN`. Authorization data such as role is loaded from the database, never trusted from the request body or token.

## Role-Based Authorization

The `authorize(...roles)` middleware enforces role-based access on protected endpoints, returning `403` for unauthorized role access. Three roles are supported: `admin`, `faculty`, and `student`.

- **Admin-only writes:** departments, faculty, courses, enrollments, events, user management, student create/update/delete, admin dashboard stats.
- **Admin + Faculty writes:** mark attendance, record/delete results, apply/review leaves (leave review is admin only).
- **All authenticated users:** read operations on students, departments, courses, attendance, results, events, leaves; profile and password management.

## Student API

Base path: `/api/v1/students`. Every endpoint requires `Authorization: Bearer <token>`. Responses use the standard envelope.

| Method | Path | Description | Role restriction |
|---|---|---|---|
| `POST` | `/api/v1/students` | Create a student | Admin |
| `GET` | `/api/v1/students` | Retrieve students, optionally filtered | All authenticated |
| `GET` | `/api/v1/students/:id` | Retrieve one student | All authenticated |
| `PATCH` | `/api/v1/students/:id` | Partially update a student | Admin |
| `DELETE` | `/api/v1/students/:id` | Delete a student | Admin |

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

Private. Requires `Authorization: Bearer <token>`. Calculates all values from student records in MongoDB; no statistics are hardcoded. Returns `totalStudents`, `totalDepartments`, `studentsByDepartment[]`, and `studentsBySemester[]`.

The endpoint uses one MongoDB aggregation with `$facet` to compute totals in a single round trip. An empty students collection returns zero totals and empty breakdown arrays.

### `GET /api/v1/admin/dashboard/stats`

Private. Requires `Authorization: Bearer <token>` with the `admin` role. Returns user counts by role (`totalUsers`, `usersByRole`).

## Department API

Base path: `/api/v1/departments`. Full CRUD. Write operations (create, update, delete) require the `admin` role; read operations are available to all authenticated users.

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/v1/departments` | List departments |
| `POST` | `/api/v1/departments` | Create a department (admin) |
| `GET` | `/api/v1/departments/:id` | Retrieve one department |
| `PATCH` | `/api/v1/departments/:id` | Update a department (admin) |
| `DELETE` | `/api/v1/departments/:id` | Delete a department (admin) |

Model fields: `name` (required, 2–100 chars), `description` (optional, max 500 chars).

## Faculty API

Base path: `/api/v1/faculty`. Full CRUD. Write operations require the `admin` role; read operations are available to all authenticated users.

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/v1/faculty` | List faculty |
| `POST` | `/api/v1/faculty` | Create a faculty member (admin) |
| `GET` | `/api/v1/faculty/:id` | Retrieve one faculty member |
| `PATCH` | `/api/v1/faculty/:id` | Update a faculty member (admin) |
| `DELETE` | `/api/v1/faculty/:id` | Delete a faculty member (admin) |

Model fields: `name`, `email`, `department` (ref), `designation`, `phone`, `user` (optional ref).

## Course API

Base path: `/api/v1/courses`. Full CRUD. Write operations require the `admin` role; read operations are available to all authenticated users.

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/v1/courses` | List courses |
| `POST` | `/api/v1/courses` | Create a course (admin) |
| `GET` | `/api/v1/courses/:id` | Retrieve one course |
| `PATCH` | `/api/v1/courses/:id` | Update a course (admin) |
| `DELETE` | `/api/v1/courses/:id` | Delete a course (admin) |

Model fields: `name`, `code` (unique), `department` (ref), `faculty` (optional ref), `credits`, `semester`.

## Enrollment API

Base path: `/api/v1/enrollments`. Write operations require the `admin` role; read operations are available to all authenticated users.

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/v1/enrollments` | List enrollments (filterable by student/course) |
| `POST` | `/api/v1/enrollments` | Create an enrollment (admin) |
| `PATCH` | `/api/v1/enrollments/:id` | Update an enrollment (admin) |
| `DELETE` | `/api/v1/enrollments/:id` | Delete an enrollment (admin) |

Model fields: `student` (ref), `course` (ref), `status` (enum: enrolled, completed, dropped, withdrawn).

## Attendance API

Base path: `/api/v1/attendance`.

| Method | Path | Description | Role restriction |
|---|---|---|---|
| `POST` | `/api/v1/attendance` | Mark attendance | Admin / Faculty |
| `GET` | `/api/v1/attendance` | List attendance records (filterable by student, date, course) | All authenticated |
| `GET` | `/api/v1/attendance/summary` | Per-student attendance summary | All authenticated |

Model fields: `student` (ref), `course` (string), `date`, `status` (enum: present, absent, late), `markedBy` (ref).

## Results API

Base path: `/api/v1/results`.

| Method | Path | Description | Role restriction |
|---|---|---|---|
| `POST` | `/api/v1/results` | Record a result | Admin / Faculty |
| `GET` | `/api/v1/results` | List results (filterable by student, course, semester) | All authenticated |
| `GET` | `/api/v1/results/transcript` | Student transcript with course-populated results | All authenticated |
| `DELETE` | `/api/v1/results/:id` | Delete a result | Admin / Faculty |

Model fields: `student` (ref), `course` (ref), `marks`, `totalMarks`, `grade`, `semester`, `examType`, `recordedBy` (ref).

## Events API

Base path: `/api/v1/events`. Write operations require the `admin` role; read operations are available to all authenticated users.

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/v1/events` | List events (filterable by date range, category) |
| `POST` | `/api/v1/events` | Create an event (admin) |
| `GET` | `/api/v1/events/:id` | Retrieve one event |
| `PATCH` | `/api/v1/events/:id` | Update an event (admin) |
| `DELETE` | `/api/v1/events/:id` | Delete an event (admin) |

Model fields: `title`, `description`, `category` (20 categories), `startDate`, `endDate`, `startTime`, `endTime` (HH:MM), `createdBy` (ref).

## Leave API

Base path: `/api/v1/leaves`.

| Method | Path | Description | Role restriction |
|---|---|---|---|
| `GET` | `/api/v1/leaves` | List leaves (filterable by date range, status, student) | All authenticated |
| `POST` | `/api/v1/leaves` | Apply for leave | All authenticated |
| `PATCH` | `/api/v1/leaves/:id` | Review/approve/reject leave | Admin |

Model fields: `student` (ref), `reason` (7 reason types), `startDate`, `endDate`, `note`, `status` (enum: pending, approved, rejected), `reviewedBy` (ref).

## User API

Base path: `/api/v1/users`. Admin only.

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/v1/users` | List all users |
| `POST` | `/api/v1/users` | Create a user with an assigned role |

## Frontend

Implemented mobile screens:

- Route guard redirects authenticated users to the dashboard and guests to login. Session is restored from SecureStore on launch.
- Login and registration forms validate input, show API errors, and persist the returned JWT and basic user profile in SecureStore.
- Bottom tab bar with 7 tabs: Dashboard, Students, Attendance, Calendar, Results, Profile, Admin. The Students tab is shown to admin/faculty; the Admin tab is shown only to admins. Nested student routes (new, details, edit) are hidden from the tab bar but accessible via navigation.
- Dashboard loads totals and department/semester breakdowns from `GET /api/v1/dashboard/stats`, supports pull-to-refresh, and links to student actions. Admin users see user counts by role from `GET /api/v1/admin/dashboard/stats`.
- Student list calls the real search/filter API with debounced name or enrollment search, department search, and semester filtering.
- Student details show the full profile and support confirmed deletion.
- Add and edit screens share client validation and submit to the student CRUD API.
- Attendance screen: mark attendance form (admin/faculty), attendance history with filters, summary display.
- Calendar screen: monthly grid view with color-coded event dots, month navigation, selected-day detail panel showing events, leaves, attendance, and assignments sections. Admin can create/edit/delete events; students/faculty can apply for leave.
- Results screen: record marks form (admin/faculty), result history list, transcript view.
- Profile screen: view and edit name and email, avatar upload via device image picker (`expo-image-picker`) with base64 encoding and remove option, change password, sign-out button.
- Admin screen: department, faculty, course, and enrollment management with create forms and delete buttons.
- Loading, error, empty, and success states are provided across data screens. A global 401 response clears the session and returns the user to login.
- Authentication is required for all app screens.

## Scripts

Backend (`backend/package.json`):

| Script | Purpose |
|---|---|
| `npm start` | Start the production server (`node server.js`) |
| `npm run dev` | Start with nodemon for development |
| `npm test` | Run the Node.js built-in test runner (no tests configured yet) |
| `npm run create-admin` | Seed an initial admin user |

Frontend (`frontend/package.json`):

| Script | Purpose |
|---|---|
| `npm start` | Start the Expo development server |
| `npm run android` | Start and open on Android |

## Testing

No automated test suite is currently configured. The `backend/test/` directory is reserved for future test files. Frontend automated UI tests are not configured. The following static and bundle checks pass:

```powershell
cd frontend
npx expo install --check
npx expo-doctor
npx expo export --platform android
```

`expo-doctor` passes all checks, the dependency check reports no version issues, and Metro exports the Android bundle successfully. These checks do not replace interaction testing. Login, secure-session restoration, navigation, forms, deletion confirmation, loading/error rendering, role-based actions, and live API behavior still require an emulator or physical device connected to a configured backend.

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
- Role-based authorization is enforced on protected endpoints.
- All incoming data is validated on the server.
- All API responses use one envelope: success `{ success, message, data, meta }` or error `{ success, message, errors }`.
- API base path is `/api/v1`.
- All errors flow through the centralized error handler.
- Secrets live only in environment variables; only `.env.example` files are committed.
- Business logic stays in `backend/src/services`; controllers stay thin.
- Maintain MVC backend architecture.