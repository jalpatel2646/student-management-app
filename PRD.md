# Product Requirements Document (PRD) - Remaining Features

## Project
Student Management System (React Native/Expo frontend, Node.js/Express backend, MongoDB Atlas).

## Current Baseline
Implemented and verified:
- Backend health, JWT auth, user model, student CRUD, search/filter, dashboard stats.
- Expo Router client for auth, dashboard stats, student management.
- Backend integration tests (28 tests) and frontend bundle/Expo Doctor checks.

## Remaining Features

### 1. Role-Based Authorization
- Roles: Admin, Faculty, Student.
- Enforce permissions on every API route by role.
- Restrict student create/update/delete to Admin (or authorized Faculty).
- Restrict dashboard/data access by role.

### 2. Admin Management APIs
- Faculty CRUD.
- Department CRUD.
- Course CRUD.
- Enrollment management (assign students to courses/faculty).

### 3. Faculty Attendance
- Mark attendance per course/session.
- View attendance history.
- Attendance reports by student/course/date.

### 4. Marks and Results
- Faculty marks entry for assigned courses.
- Result calculation and grade generation.
- Student result view and transcript.

### 5. Role-Specific Dashboards
- Admin dashboard: totals, departments, enrollments, faculty/course counts.
- Faculty dashboard: assigned courses, attendance pending, marks entry tasks.
- Student dashboard: profile, enrolled courses, attendance summary, results.

### 6. Profile Management
- View/edit own profile.
- Password change/reset.
- Role-aware navigation and screens.

### 7. Validation and Error Handling Expansion
- Server-side validation for all new APIs.
- Centralized error handling for all new routes.
- Consistent API envelope across all endpoints.

### 8. Frontend Mobile Experience
- Role-specific screens and navigation.
- Attendance and marks entry UI.
- Results and transcript UI.
- Empty/loading/error states for all new flows.

### 9. Testing
- Backend integration tests for authorization, faculty, department, course, enrollment, attendance, marks, results.
- Frontend UI tests for auth, navigation, forms, deletion, and role flows.

### 10. Android Delivery
- Expo EAS Build preview APK.
- Internal distribution and testing.

## Out of Scope (First Release)
- Fees
- Timetables
- File uploads
- Notifications
- Push messaging

## Non-Functional Requirements
- MongoDB Atlas only.
- JWT-protected private APIs.
- Server-side validation is authoritative.
- No secrets in frontend.
- Maintain MVC backend architecture.
- Maintain API base path `/api/v1`.
