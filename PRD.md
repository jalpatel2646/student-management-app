# Product Requirements Document (PRD) - Remaining Features

## Project
Student Management System (React Native/Expo frontend, Node.js/Express backend, MongoDB Atlas).

## Implemented Features
- Backend health, JWT auth, user model, student CRUD, search/filter, dashboard stats.
- Role-based authorization (Admin, Faculty, Student) with protected mutations.
- Admin dashboard statistics (user counts by role).
- Department, Faculty, Course, and Enrollment management APIs and admin screens.
- Attendance tracking APIs and Expo screen, including per-student profile summary.
- Marks and results APIs and Expo screen, including transcripts.
- Profile management (view/edit own profile and change password).
- Expo Router client for auth, dashboard, students, attendance, results, profile, and admin management.
- Role-aware dashboard sections.
- Backend integration tests (44 tests) and frontend bundle/Expo Doctor checks.
- CampusFlow light theme tokens and shared component styling.

## Remaining Features
- Distinct Faculty and Student dashboard screens (beyond role-aware sections).
- Frontend UI tests for auth, navigation, forms, deletion, and role flows.
- Android APK delivery through Expo EAS Build.
- Final validation and error-handling polish for all edge cases.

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
