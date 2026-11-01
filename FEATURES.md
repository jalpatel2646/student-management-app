# Student Management System — Implemented Features & Routes

Single-file reference for everything currently implemented in the app. Only features
listed here exist. Anything under "Planned / Not Implemented" is not built yet.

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
| Tests | Node.js built-in test runner (`node --test`) |

---

## 2. Implemented Features

### Authentication & Session
- Registration with name, email, password (public).
- Login with email, password (public).
- Password hashing with bcryptjs (12 salt rounds); plaintext passwords are never stored or returned.
- JWT access tokens signed with HS256, issuer/audience set, user ID as subject.
- `GET /auth/me` returns the authenticated user.
- Server loads role from the database, never trusts client-supplied role; registration always creates role `student`.
- JWT config validated at startup (secret length >= 32, non-placeholder, valid expiry format).
- Client session persisted in Expo SecureStore (token + basic user profile).
- Session restored on app launch and re-validated against `GET /auth/me`.
- Global `401` handler clears the stored session and returns the user to login.
- Sign out with confirmation clears the stored session.

### Student Management (CRUD)
- Create, list, read one, partially update, and delete students.
- All student routes require a valid JWT.
- Writable fields: `name`, `enrollmentNumber`, `email`, `phone`, `department`, `semester`.
- Enrollment number and email are normalized (uppercase / lowercase) and unique.
- Server-managed/unknown fields (`_id`, `createdAt`, `updatedAt`, `__v`, `role`, etc.) are rejected.
- `PATCH` requires at least one writable field.
- Duplicate email or enrollment returns `409`.
- Invalid ObjectId returns `400`; missing student returns `404`.

### Search & Filtering
- `search`: case-insensitive partial match on `name` or `enrollmentNumber`, max 100 chars.
- `department`: case-insensitive partial match, max 100 chars.
- `semester`: integer 1–12.
- Filters combine with AND; results sorted newest first (`createdAt` desc, `_id` desc).
- Regex metacharacters are escaped and treated literally (no regex injection).
- Empty results return `200` with `[]` and `meta.count = 0`.

### Dashboard
- Database-backed statistics (no mock/hardcoded data) via a single MongoDB `$facet` aggregation:
  - `totalStudents`
  - `totalDepartments`
  - `studentsByDepartment[]` (`department`, `count`)
  - `studentsBySemester[]` (`semester`, `count`)
- Empty collection returns zeroed totals and empty arrays.

### Mobile UX / State
- Expo Router route guards: guests -> login, authenticated -> dashboard.
- Login and registration forms with client-side validation and API error display.
- Dashboard with user profile card, stat cards, department bar breakdown, semester chips,
  empty/error/loading states, and pull-to-refresh.
- Student directory with debounced search (350 ms), department and semester filters,
  clear-filters action, result count, pull-to-refresh, and empty/error/loading states.
- Student details screen with contact info and created/updated timestamps.
- Add and edit screens share a validated student form.
- Delete with native confirmation dialog.
- Global success/error notices auto-dismiss after 4.5 s.
- Central API client with 15 s timeout, JSON envelope parsing, and friendly network errors.
- API URL resolution: `EXPO_PUBLIC_API_URL`, else Expo dev host, else platform fallback.
- Accessibility labels on key detail rows; responsive layouts.

---

## 3. Backend API Routes

Base path: `/api/v1`. Every response uses one envelope:

```json
{ "success": true, "message": "...", "data": {}, "meta": {} }
```

```json
{ "success": false, "message": "...", "errors": [] }
```

### Health

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | No | Liveness check (legacy alias) |
| GET | `/api/v1/health` | No | Liveness check |

### Authentication — `/api/v1/auth`

| Method | Path | Auth | Body | Success | Errors |
|---|---|---|---|---|---|
| POST | `/register` | No | `name`, `email`, `password` | `201` `{ user, token }` | `400`, `409` |
| POST | `/login` | No | `email`, `password` | `200` `{ user, token }` | `400`, `401` |
| GET | `/me` | Bearer | — | `200` `{ user }` | `401` |

Validation rules:
- `name`: string, 2–100 chars.
- `email`: valid address, normalized lowercase, max 254 chars, unique.
- `password`: string, min 8 chars, max 72 bytes (bcrypt limit).

### Students — `/api/v1/students` (all require Bearer token)

| Method | Path | Description | Success | Errors |
|---|---|---|---|---|
| POST | `/` | Create student | `201` `{ student }` | `400`, `401`, `409` |
| GET | `/` | List/filter students | `200` `{ students }`, `meta.count` | `400`, `401` |
| GET | `/:id` | Get one student | `200` `{ student }` | `400`, `401`, `404` |
| PATCH | `/:id` | Partial update | `200` `{ student }` | `400`, `401`, `404`, `409` |
| DELETE | `/:id` | Delete student | `200` `{ id }` | `400`, `401`, `404` |

List query parameters: `search`, `department`, `semester`.

Writable field rules:
- `name`: string, 2–100 chars.
- `enrollmentNumber`: 3–30 chars, `^[A-Z0-9][A-Z0-9/_-]{2,29}$`, normalized uppercase, unique.
- `email`: valid address, normalized lowercase, max 254 chars, unique.
- `phone`: 7–15 digits with optional leading `+`.
- `department`: string, 2–100 chars.
- `semester`: integer 1–12.

### Dashboard — `/api/v1/dashboard`

| Method | Path | Auth | Description | Success |
|---|---|---|---|---|
| GET | `/stats` | Bearer | Aggregated student statistics | `200` `{ stats }` |

### Error Handling
- `400` validation failed (field errors in `errors[]`).
- `401` missing, malformed, expired, or invalid token; deleted user.
- `404` unknown route or missing student.
- `409` duplicate email or enrollment number.
- `500` unexpected/server error; details hidden in production.
- All errors flow through the centralized error handler.

---

## 4. Database Models (Mongoose)

### User
| Field | Type | Notes |
|---|---|---|
| `name` | String | required, 2–100 chars |
| `email` | String | required, unique, lowercase, valid email |
| `passwordHash` | String | required, bcrypt hash, `select: false`, excluded from JSON |
| `role` | String | enum `admin`, `faculty`, `student`; default `student` |
| `createdAt` / `updatedAt` | Date | timestamps |

### Student
| Field | Type | Notes |
|---|---|---|
| `name` | String | required, 2–100 chars |
| `enrollmentNumber` | String | required, unique, uppercase, 3–30 chars |
| `email` | String | required, unique, lowercase, valid email |
| `phone` | String | required, 7–15 digits, optional `+` |
| `department` | String | required, 2–100 chars |
| `semester` | Number | required, integer 1–12 |
| `createdAt` / `updatedAt` | Date | timestamps |

Mongo connections are managed in `backend/src/config/database.js`; auto-index is disabled
in production, so unique indexes must be created at deploy time.

---

## 5. Frontend Routes (Expo Router)

Route paths map to files under `frontend/app`.

| Path | File | Access | Purpose |
|---|---|---|---|
| `/` | `app/index.js` | Public | Redirect: dashboard if authenticated, else login |
| `/login` | `app/(auth)/login.js` | Guest only | Sign in |
| `/register` | `app/(auth)/register.js` | Guest only | Create account |
| `/dashboard` | `app/(app)/dashboard.js` | Auth only | Profile, stats, breakdowns, actions |
| `/students` | `app/(app)/students/index.js` | Auth only | Searchable/filterable directory |
| `/students/new` | `app/(app)/students/new.js` | Auth only | Create student |
| `/students/:id` | `app/(app)/students/[id]/index.js` | Auth only | Student details + delete |
| `/students/:id/edit` | `app/(app)/students/[id]/edit.js` | Auth only | Edit student |
| `*` | `app/+not-found.js` | Public | Not-found screen |

Layouts:
- `app/_layout.js` — SafeAreaProvider, AuthProvider, NoticeProvider, root Stack.
- `app/(auth)/_layout.js` — guest-only guard, fade animation.
- `app/(app)/_layout.js` — auth-only guard, styled Stack with screen titles.

---

## 6. Frontend Services (API layer)

No `fetch` calls exist inside components/screens; all network access goes through `frontend/services`.

| File | Responsibility |
|---|---|
| `services/apiConfig.js` | Resolves `API_BASE_URL` / `API_HOST` |
| `services/api.js` | `apiRequest`, `ApiError`, token injection, 401 handler, timeout, `buildQuery`, `describeApiError` |
| `services/authService.js` | `login`, `register`, `getCurrentUser` |
| `services/dashboardService.js` | `getDashboardStats` |
| `services/studentService.js` | `listStudents`, `getStudentById`, `createStudent`, `updateStudent`, `deleteStudent` |
| `services/tokenStorage.js` | SecureStore session get/store/clear |

Endpoint mapping:
- `POST /auth/register` -> `authService.register`
- `POST /auth/login` -> `authService.login`
- `GET /auth/me` -> `authService.getCurrentUser`
- `GET /dashboard/stats` -> `dashboardService.getDashboardStats`
- `GET /students` -> `studentService.listStudents`
- `GET /students/:id` -> `studentService.getStudentById`
- `POST /students` -> `studentService.createStudent`
- `PATCH /students/:id` -> `studentService.updateStudent`
- `DELETE /students/:id` -> `studentService.deleteStudent`

---

## 7. Frontend Components / Contexts / Hooks

### Components (`frontend/components`)
| Component | Purpose |
|---|---|
| `Screen` | Page wrapper with safe area + optional scroll/refresh |
| `AuthLayout` | Branded auth page layout |
| `Card` | Surface container |
| `Button` | Primary/secondary/ghost/danger actions with loading |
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
- `AuthContext` — session status (`loading` / `authenticated` / `unauthenticated`), user, `login`, `register`, `logout`, SecureStore restore, 401 auto-logout.
- `NoticeContext` — global transient notices (auto-dismiss 4.5 s).

### Hooks
- `useDebouncedValue` — debounces search/filter input (350 ms).

### Theme
- `constants/theme.js` — colors, spacing, radii, typography, shadows.

---

## 8. Environment Variables

Backend (`backend/.env`, never committed; template in `backend/.env.example`):
| Variable | Purpose |
|---|---|
| `NODE_ENV` | `development`, `production`, or `test` |
| `PORT` | API port (default `5000`) |
| `CORS_ORIGIN` | Allowed origin (`*` in development) |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Random secret, >= 32 chars, non-placeholder |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d` or `1h` |

Frontend (`frontend/.env`, template in `frontend/.env.example`):
| Variable | Purpose |
|---|---|
| `EXPO_PUBLIC_API_URL` | Backend base URL including `/api/v1` (public, no secrets) |

`EXPO_PUBLIC_*` values are embedded in the JS bundle. Never put secrets there.

---

## 9. Commands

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

Expected startup: the server validates JWT config, connects to MongoDB, then listens on
`http://localhost:5000`. Health check: `GET http://localhost:5000/api/v1/health`.

---

## 10. Verification Status

- Backend test suite: **28 tests, all passing** (`npm test`).
  - 7 model tests (schemas, validation, indexes, error mapping).
  - 6 authentication tests (register, login, hashing, token checks, `/me`).
  - 8 student CRUD tests.
  - 7 search/filter/dashboard tests.
- Integration tests use isolated local MongoDB databases and drop them afterward.
- Live MongoDB Atlas connection verified: database `Student_app`, health `200`, login read `401`.
- All backend JavaScript files pass `node --check`.
- Frontend static checks previously verified: `expo-doctor`, `expo install --check`, Android Metro export.
- Frontend live device/emulator interaction against the backend: **not yet tested**.

---

## 11. Planned / Not Implemented

Do not assume these work:

- Role-based authorization (JWT auth exists, but any authenticated user can access student/dashboard endpoints).
- Faculty, department, and course APIs.
- Attendance and results features.
- Role-specific mobile experiences.
- Admin management of users, faculty, departments, courses, enrollments.
- Fees, timetables, file uploads, notifications, push messaging (out of first-release scope).
- Frontend automated UI tests.
- Android APK via Expo EAS Build.
- Pagination for the student list (currently returns all matches).

---

## 12. Non-Negotiable Constraints

- MongoDB Atlas + Mongoose are the only application database stack (no SQL/Prisma).
- Separate `frontend/` and `backend/` packages with separate dependencies.
- The mobile app never connects to the database directly.
- All private APIs require a valid JWT.
- All incoming data is validated on the server.
- Secrets live only in environment variables; only `.env.example` files are committed.
- Business logic stays in `backend/src/services`; controllers stay thin.
