# Product Requirements Document (PRD) - Remaining Features

## Project
Student Management System (React Native/Expo frontend, Node.js/Express backend, MongoDB Atlas).

## Implemented Features
- Backend health, JWT auth, user model, student CRUD, search/filter, dashboard stats.
- Role-based authorization (Admin, Faculty, Student) with protected mutations.
- Admin dashboard statistics (user counts by role).
- Department, Faculty, and Course managemeincluding transcripts.
- Expo Router client for auth, dashboard, students, attendance, results, and admin management.
- Backend integration tests (36 tests) and frontend bundle/Expo Doctor checks.

## Remaining Features
- Role-specific dashboards for Faculty and Student (distinct screens and widgets).
- Profile management (view/edit own profilnt APIs and admin screens.
- Enrollment management APIs and admin screen.
- Attendance tracking APIs and Expo screen, including per-student profile summary.
- Marks and results APIs and Expo screen, e, password change/reset).
- Frontend UI tests for auth, navigation, forms, deletion, and role flows.
- Broader backend integration tests for newly added management APIs.
- Android APK delivery through Expo EAS Build.
- Validation and error handling polish for all remaining edge cases.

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
