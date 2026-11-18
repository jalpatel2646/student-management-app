# Product Requirements Document (PRD) — CampusFlow Student Management System

## Project Overview
CampusFlow is a full-stack mobile-first student management system built with **React Native / Expo** (frontend) and **Node.js / Express** (backend), backed by **MongoDB Atlas**. The application supports three user roles — **Admin**, **Faculty**, and **Student** — each with tailored dashboards, permission-gated actions, and dedicated mobile experiences.

---

## 1. Tech Stack

| Layer | Technology |
|---|---|
| Mobile | React Native 0.88.1, React 19.3.0 |
| Mobile framework | Expo SDK ~58, Expo Router ~58 |
| Language | JavaScript only (no TypeScript source) |
| Backend | Node.js >= 22.13, Express ^5.3 |
| Database | MongoDB Atlas via Mongoose ^9.11 |
| Auth | JWT (jsonwebtoken ^9), bcryptjs ^3 |
| Validation | express-validator ^7 |
| Mobile storage | expo-secure-store |
| Image picker | expo-image-picker |
| Tests | Node.js built-in test runner (`node --test`) |

---

## 2. Implemented Features

### 2.1 Authentication & Session Management

- **Registration** (`POST /api/v1/auth/register`) — public endpoint; creates users with `name`, `email`, `password`; always assigns role `student`.
- **Login** (`POST /api/v1/auth/login`) — public endpoint; validates credentials and returns a JWT access token.
- **Session introspection** (`GET /api/v1/auth/me`) — returns the authenticated user object (role loaded from DB, never trusted from client).
- **Password hashing** — bcryptjs with 12 salt rounds; plaintext passwords are never stored or returned.
- **JWT tokens** — HS256-signed; issuer/audience/subject claims set; secret validated at startup (>= 32 chars, non-placeholder, valid expiry format).
- **Client session persistence** — token and user profile stored in Expo SecureStore; auto-restored on app launch and re-validated against `/auth/me`.
- **Global 401 handler** — clears stored session and returns user to login screen on any unauthorized response.
- **Sign-out** — confirmation dialog, clears SecureStore session.
- **Profile update** (`PATCH /api/v1/auth/profile`) — update name, email, and avatar (base64 data URI).
- **Password change** (`PATCH /api/v1/auth/password`) — change password using current password verification.

### 2.2 Role-Based Authorization (RBAC)

- Three roles: `admin`, `faculty`, `student`.
- **Backend middleware** (`authorize(...roles)`) enforces role-based access on protected endpoints, returning `403` for unauthorized role access.
- **Role-gated mutations**:
  - Admin-only: create/update/delete departments, faculty, courses, enrollments, events, user management, admin dashboard stats.
  - Admin + Faculty: mark attendance, record/delete results.
  - All authenticated: read operations on students, departments, courses, attendance, results, events, leaves.
- **Frontend role awareness**: tab navigation hides admin tab for non-admins; dashboard renders role-specific sections; calendar adapts event creation (admin) vs. leave application (non-admin).

### 2.3 Student Management (CRUD)

- **Create** (`POST /api/v1/students`) — validated fields: `name`, `enrollmentNumber`, `email`, `phone`, `department`, `semester`.
- **List/Filter** (`GET /api/v1/students`) — with search, department, and semester query parameters.
- **Read** (`GET /api/v1/students/:id`) — single student details.
- **Update** (`PATCH /api/v1/students/:id`) — partial update requiring at least one writable field.
- **Delete** (`DELETE /api/v1/students/:id`) — with native confirmation dialog on frontend.
- **Normalization** — enrollment number uppercased, email lowercased; duplicate detection returns `409`.
- **Server-side validation** — rejects server-managed/unknown fields (`_id`, `createdAt`, `role`, etc.).

### 2.4 Search & Filtering

- `search`: case-insensitive partial match on `name` or `enrollmentNumber` (max 100 chars).
- `department`: case-insensitive partial match (max 100 chars).
- `semester`: integer 1–12.
- Filters combine with AND; results sorted by `createdAt` desc, `_id` desc.
- Regex metacharacters escaped to prevent injection; empty results return `200` with `[]`.

### 2.5 Dashboard

- **Student dashboard stats** (`GET /api/v1/dashboard/stats`) — MongoDB `$facet` aggregation providing `totalStudents`, `totalDepartments`, `studentsByDepartment[]`, `studentsBySemester[]`.
- **Admin dashboard stats** (`GET /api/v1/admin/dashboard/stats`) — user counts by role (`totalUsers`, `usersByRole`).
- **Role-specific dashboard views**:
  - **Student**: hero profile card, student UID, enrolled subjects count, semester attendance card with progress bar and monthly trend chart, "My Subjects" grid with grades/marks, today's schedule placeholder.
  - **Admin**: admin overview card (user counts by role), management shortcut, student/attendance/results action buttons.
  - **Faculty**: assigned courses list, student/attendance/results action buttons.

### 2.6 Department Management

- **Model**: `name` (required, 2–100 chars), `description` (optional, max 500 chars).
- **API** (`/api/v1/departments`): full CRUD — list, create (admin), get by ID, update (admin), delete (admin).
- **Frontend**: admin screen with create form, list with delete buttons.

### 2.7 Faculty Management

- **Model**: `name`, `email`, `department` (ref), `designation`, `phone`, `user` (optional ref).
- **API** (`/api/v1/faculty`): full CRUD — list, create (admin), get by ID, update (admin), delete (admin).
- **Frontend**: admin screen with create form (department selector chips), list with delete buttons.

### 2.8 Course Management

- **Model**: `name`, `code` (unique), `department` (ref), `faculty` (optional ref), `credits`, `semester`.
- **API** (`/api/v1/courses`): full CRUD — list, create (admin), get by ID, update (admin), delete (admin).
- **Frontend**: admin screen with create form (department + faculty selector chips, credits, semester fields), list with delete buttons.

### 2.9 Enrollment Management

- **Model**: `student` (ref), `course` (ref), `status` (enum: enrolled, completed, dropped, withdrawn).
- **API** (`/api/v1/enrollments`): create (admin), list (filterable by student/course), update (admin), delete (admin).
- **Frontend**: admin screen with create form (student ID, course ID, status), enrollment list with delete, used on student dashboard to display enrolled subjects.

### 2.10 Attendance Tracking

- **Model**: `student` (ref), `course` (string), `date`, `status` (enum: present, absent, late), `markedBy` (ref).
- **API** (`/api/v1/attendance`):
  - `POST /` — mark attendance (admin/faculty only).
  - `GET /` — list attendance records (filterable by student, date, course).
  - `GET /summary` — per-student attendance summary (total, present, absent, late counts).
- **Frontend attendance screen**: mark attendance form (admin/faculty), attendance history with filters, summary display.
- **Dashboard integration**: student dashboard shows attendance rate with progress bar, monthly attendance trend bar chart.

### 2.11 Results & Transcripts

- **Model**: `student` (ref), `course` (ref), `marks`, `totalMarks`, `grade`, `semester`, `examType`, `recordedBy` (ref).
- **API** (`/api/v1/results`):
  - `POST /` — record result (admin/faculty only).
  - `GET /` — list results (filterable by student, course, semester).
  - `GET /transcript` — student transcript with course-populated results.
  - `DELETE /:id` — delete result (admin/faculty only).
- **Frontend results screen**: record marks form (admin/faculty), result history list, transcript view.
- **Dashboard integration**: student subjects grid shows grades and marks from enrolled courses.

### 2.12 Event Management & Calendar

- **Model**: `title`, `description`, `category` (20 categories including assignment, holiday, exam, hackathon, placement drives, etc.), `startDate`, `endDate`, `startTime`, `endTime` (HH:MM), `createdBy` (ref).
- **API** (`/api/v1/events`):
  - `GET /` — list events (filterable by date range, category).
  - `POST /` — create event (admin only).
  - `GET /:id` — get single event.
  - `PATCH /:id` — update event (admin only).
  - `DELETE /:id` — delete event (admin only).
- **Category system**: 20 event categories with color-coded labels (assignment/yellow, holiday/green, exam/red, hackathon/teal, etc.).
- **Frontend calendar screen**:
  - Monthly grid view with day cells showing color-coded event dots.
  - Month navigation (previous/next) and "Today" shortcut.
  - Selected day detail panel showing events, leaves, attendance, and assignments sections.
  - Responsive layout (side-by-side on wide screens).
  - Admin: create/edit/delete events via modal forms.
  - Non-admin: view events.

### 2.13 Leave Management

- **Model**: `student` (ref), `reason` (7 reason types: sick leave, personal, family functions, emergency, travel, duty leave, others), `startDate`, `endDate`, `note`, `status` (pending/approved/rejected), `reviewedBy` (ref).
- **API** (`/api/v1/leaves`):
  - `GET /` — list leaves (filterable by date range, status, student).
  - `POST /` — apply for leave (any authenticated user).
  - `PATCH /:id` — review/approve/reject leave (admin only).
- **Frontend (calendar screen)**:
  - Students/faculty can apply for leave on future dates via modal form (reason selector, date range, note).
  - Admin can approve/reject pending leaves inline.
  - Leave status displayed with color-coded chips (pending/yellow, approved/green, rejected/red).

### 2.14 User Management (Admin)

- **API** (`/api/v1/users`):
  - `GET /` — list all users (admin only).
  - `POST /` — create user with assigned role (admin only).
- Used by admin dashboard to display user counts by role.

### 2.15 Profile Management

- **Frontend profile screen**:
  - View and edit name and email.
  - Avatar upload via device image picker (`expo-image-picker`), with base64 encoding; avatar remove option.
  - Change password (current + new) for non-student roles.
  - Sign-out button.
- **Avatar display**: initials fallback when no avatar set; shown in dashboard header and profile card.

### 2.16 Tab-Based Navigation

- **Bottom tab bar** with 7 tabs: Dashboard, Students, Attendance, Calendar, Results, Profile, Admin.
- Admin tab dynamically hidden for non-admin users (`href: null`).
- Nested student routes (`students/new`, `students/[id]`, `students/[id]/edit`) hidden from tab bar but accessible via navigation.
- Auth guard redirects unauthenticated users to login; loading state shown during session restore.

---

## 3. Database Models (Mongoose)

| Model | Key Fields | Notes |
|---|---|---|
| **User** | `name`, `email`, `passwordHash`, `role` | role enum: admin/faculty/student, default student |
| **Student** | `name`, `enrollmentNumber`, `email`, `phone`, `department`, `semester` | unique enrollment + email |
| **Department** | `name`, `description` | referenced by Faculty, Course |
| **Faculty** | `name`, `email`, `department`, `designation`, `phone`, `user` | department ref |
| **Course** | `name`, `code`, `department`, `faculty`, `credits`, `semester` | unique code, department + faculty refs |
| **Enrollment** | `student`, `course`, `status` | status enum: enrolled/completed/dropped/withdrawn |
| **Attendance** | `student`, `course`, `date`, `status`, `markedBy` | status enum: present/absent/late |
| **Result** | `student`, `course`, `marks`, `totalMarks`, `grade`, `semester`, `examType`, `recordedBy` | student + course refs |
| **Event** | `title`, `description`, `category`, `startDate`, `endDate`, `startTime`, `endTime`, `createdBy` | 20 category types, indexed on dates |
| **Leave** | `student`, `reason`, `startDate`, `endDate`, `note`, `status`, `reviewedBy` | status enum: pending/approved/rejected |

---

## 4. Backend API Route Summary

Base path: `/api/v1`. Envelope responses: `{ success, message, data, meta }` or `{ success, message, errors }`.

| Resource | Path | Methods | Auth | Role restriction |
|---|---|---|---|---|
| Health | `/api/health`, `/api/v1/health` | GET | No | — |
| Auth | `/api/v1/auth` | POST register/login, GET me, PATCH profile/password | Public (register/login), Bearer | — |
| Students | `/api/v1/students` | GET, POST, GET/:id, PATCH/:id, DELETE/:id | Bearer | — |
| Dashboard | `/api/v1/dashboard/stats` | GET | Bearer | — |
| Admin Dashboard | `/api/v1/admin/dashboard/stats` | GET | Bearer | Admin |
| Departments | `/api/v1/departments` | GET, POST, GET/:id, PATCH/:id, DELETE/:id | Bearer | Write: Admin |
| Faculty | `/api/v1/faculty` | GET, POST, GET/:id, PATCH/:id, DELETE/:id | Bearer | Write: Admin |
| Courses | `/api/v1/courses` | GET, POST, GET/:id, PATCH/:id, DELETE/:id | Bearer | Write: Admin |
| Enrollments | `/api/v1/enrollments` | GET, POST, PATCH/:id, DELETE/:id | Bearer | Write: Admin |
| Attendance | `/api/v1/attendance` | GET, POST, GET/summary | Bearer | Mark: Admin/Faculty |
| Results | `/api/v1/results` | GET, POST, GET/transcript, DELETE/:id | Bearer | Record/Delete: Admin/Faculty |
| Events | `/api/v1/events` | GET, POST, GET/:id, PATCH/:id, DELETE/:id | Bearer | Write: Admin |
| Leaves | `/api/v1/leaves` | GET, POST, PATCH/:id | Bearer | Review: Admin |
| Users | `/api/v1/users` | GET, POST | Bearer | Admin |

---

## 5. Frontend Routes (Expo Router)

| Path | File | Access | Purpose |
|---|---|---|---|
| `/` | `app/index.js` | Public | Auto-redirect: dashboard if authenticated, else login |
| `/login` | `app/(auth)/login.js` | Guest only | Sign-in form |
| `/register` | `app/(auth)/register.js` | Guest only | Registration form |
| `/dashboard` | `app/(app)/dashboard.js` | Auth only | Role-aware dashboard with stats and actions |
| `/students` | `app/(app)/students/index.js` | Auth only | Searchable/filterable student directory |
| `/students/new` | `app/(app)/students/new.js` | Auth only | Create student form |
| `/students/:id` | `app/(app)/students/[id]/index.js` | Auth only | Student details + delete |
| `/students/:id/edit` | `app/(app)/students/[id]/edit.js` | Auth only | Edit student form |
| `/attendance` | `app/(app)/attendance.js` | Auth only | Mark attendance (admin/faculty), history, summary |
| `/calendar` | `app/(app)/calendar.js` | Auth only | Monthly calendar, events, leaves, attendance view |
| `/results` | `app/(app)/results.js` | Auth only | Record marks (admin/faculty), results, transcript |
| `/profile` | `app/(app)/profile.js` | Auth only | Edit profile, avatar upload, change password, sign out |
| `/admin` | `app/(app)/admin.js` | Admin only | Department/faculty/course/enrollment management |
| `*` | `app/+not-found.js` | Public | 404 screen |

---

## 6. Frontend Architecture

### Services (API layer — no `fetch` in components)

| Service | Responsibilities |
|---|---|
| `apiConfig.js` | Resolves `API_BASE_URL` / `API_HOST` |
| `api.js` | `apiRequest`, `ApiError`, token injection, 401 handler, 15s timeout, `buildQuery`, `describeApiError` |
| `authService.js` | `login`, `register`, `getCurrentUser`, `updateProfile` |
| `dashboardService.js` | `getDashboardStats` |
| `adminDashboardService.js` | `getAdminDashboardStats` |
| `studentService.js` | `listStudents`, `getStudentById`, `createStudent`, `updateStudent`, `deleteStudent` |
| `attendanceService.js` | `listAttendance`, `markAttendance`, `getAttendanceSummary` |
| `resultService.js` | `listResults`, `recordResult`, `getTranscript`, `deleteResult` |
| `courseService.js` | `listCourses`, `createCourse`, `deleteCourse` |
| `departmentService.js` | `listDepartments`, `createDepartment`, `deleteDepartment` |
| `facultyService.js` | `listFaculty`, `createFaculty`, `deleteFaculty` |
| `enrollmentService.js` | `listEnrollments`, `createEnrollment`, `deleteEnrollment` |
| `eventService.js` | `listEvents`, `createEvent`, `updateEvent`, `deleteEvent` |
| `leaveService.js` | `listLeaves`, `createLeave`, `reviewLeave` |
| `tokenStorage.js` | SecureStore session get/store/clear |

### Components

| Component | Purpose |
|---|---|
| `Screen` | Page wrapper with safe area + optional scroll/refresh |
| `AuthLayout` | Branded auth page layout |
| `Card` | Surface container |
| `Button` | Primary/secondary/ghost/danger actions with loading state |
| `FormField` | Labeled input with error + required marker |
| `StudentForm` | Shared create/edit student form + validation |
| `StudentCard` | Directory list item |
| `StudentFilters` | Search, department, semester filter controls |
| `SemesterPicker` | Semester selector |
| `StatCard` | Dashboard metric card |
| `Banner` | Inline success/error message |
| `LoadingState` | Loading indicator/state |
| `ErrorState` | Error state with retry |
| `EmptyState` | Empty state with optional action |

### Contexts

| Context | Responsibilities |
|---|---|
| `AuthContext` | Session status (loading/authenticated/unauthenticated), user object, `login`, `register`, `logout`, `updateUser`, SecureStore restore, 401 auto-logout |
| `NoticeContext` | Global transient notices (auto-dismiss 4.5s) |

### Constants

| File | Contents |
|---|---|
| `theme.js` | Colors, spacing, typography, radii, shadows — CampusFlow light theme |
| `eventCategories.js` | 20 event categories with labels/colors, leave reasons, leave status colors, helper functions |

### Hooks

| Hook | Purpose |
|---|---|
| `useDebouncedValue` | Debounces search/filter input (350ms) |

---

## 7. Testing & Verification

- **Backend integration test suite**: 8 test files covering:
  - `models.test.js` — schema validation, indexes, error mapping.
  - `auth.test.js` — register, login, hashing, token checks, `/me`.
  - `students.test.js` — CRUD operations.
  - `search-dashboard.test.js` — search/filter/dashboard aggregation.
  - `management.test.js` — department, faculty, course, enrollment CRUD.
  - `attendance.test.js` — attendance marking and retrieval.
  - `events.test.js` — event CRUD.
  - `leaves.test.js` — leave application and review.
- Integration tests use isolated local MongoDB databases; databases dropped after tests.
- All backend JavaScript files pass `node --check`.
- Frontend static checks verified: `expo-doctor`, `expo install --check`, Android Metro export.

---

## 8. Environment Variables

### Backend (`backend/.env`, template `.env.example`)

| Variable | Purpose |
|---|---|
| `NODE_ENV` | `development`, `production`, or `test` |
| `PORT` | API port (default `5000`) |
| `CORS_ORIGIN` | Allowed origin (`*` in development) |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Random secret, >= 32 chars, non-placeholder |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d` or `1h` |

### Frontend (`frontend/.env`, template `.env.example`)

| Variable | Purpose |
|---|---|
| `EXPO_PUBLIC_API_URL` | Backend base URL including `/api/v1` (public, no secrets) |

---

## 9. Error Handling

- `400` — validation failed (field errors in `errors[]`).
- `401` — missing, malformed, expired, or invalid token; deleted user.
- `403` — insufficient role permissions.
- `404` — unknown route or missing resource.
- `409` — duplicate email or enrollment number.
- `500` — unexpected server error; details hidden in production.
- All errors flow through centralized `errorHandler` middleware.
- Frontend: `describeApiError()` converts API errors to human-friendly messages; `Banner` component displays inline.

---

## 10. Remaining / Planned Features

- Frontend automated UI tests (auth flows, navigation, forms, deletion, role-specific flows).
- Android APK delivery through Expo EAS Build.
- Final validation and error-handling polish for all edge cases.
- Pagination for student/resource lists (currently returns all matches).

---

## 11. Out of Scope (First Release)

- Fees management
- Timetable system (placeholder exists on dashboard)
- File uploads (beyond base64 avatar)
- Push notifications
- Push messaging

---

## 12. Non-Functional Requirements

- MongoDB Atlas + Mongoose are the only application database stack (no SQL/Prisma).
- Separate `frontend/` and `backend/` packages with separate dependencies.
- The mobile app never connects to the database directly.
- All private APIs require a valid JWT.
- All incoming data is validated on the server (server-side validation is authoritative).
- No secrets in frontend — `EXPO_PUBLIC_*` values only.
- Business logic stays in `backend/src/services`; controllers stay thin.
- Maintain MVC backend architecture.
- Maintain API base path `/api/v1`.
- Secrets live only in environment variables; only `.env.example` files are committed.

---

## 13. Commands

```powershell
# Backend
cd backend
npm install
npm run dev      # nodemon server.js
npm start        # node server.js
npm test         # node --test

# Frontend
cd frontend
npm install
npm start
npm run android
```

Expected startup: server validates JWT config, connects to MongoDB, then listens on `http://localhost:5000`. Health check: `GET http://localhost:5000/api/v1/health`.
