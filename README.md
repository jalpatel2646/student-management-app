<p align="center">
  <img
    src="https://capsule-render.vercel.app/api?type=waving&color=0:F8F2EA,100:D9B99C&height=220&section=header&text=Nexora&fontSize=60&fontColor=3E2723&animation=fadeIn&fontAlignY=35&desc=Attendance%20%26%20Student%20Management%20Portal&descAlignY=58&descSize=20"
    width="100%"
    alt="Nexora - Attendance & Student Management Portal"
  />
</p>

<p align="center">
  <img
    src="https://readme-typing-svg.demolab.com?font=Georgia&weight=600&size=18&duration=3000&pause=1000&color=B85D36&center=true&vCenter=true&width=650&lines=Unified+Academic+Administration+Portal;Role-Based+Access+for+Admin%2C+Faculty+%26+Students;Real-Time+Attendance%2C+Results%2C+Calendar+%26+Leaves"
    alt="Nexora Highlights"
  />
</p>

A unified academic administration and student portal designed for colleges and universities. The platform centralizes academic operations across administrators, faculty members, and students, providing dedicated role-based workflows for student lifecycle management, attendance monitoring, examination grading, academic calendar scheduling, and leave requests.

## Project Overview

Nexora provides a multi-role digital campus environment:

- Administrators manage departments, courses, faculty assignments, student records, user accounts, and system-wide leaves.
- Faculty record daily course attendance, submit examination marks, manage course enrollments, and coordinate schedules.
- Students track attendance percentages with visual analytics, review enrolled subjects, view academic transcripts, browse campus events, and submit leave applications.

## Core Features and Modules

### Authentication and Access Control
- Role-based access control supporting Admin, Faculty, and Student roles.
- Protected route guards ensuring users only access authorized features.
- Persistent session handling with secure credentials management.
- User profile management including avatar updates and password changes.

### Student Administration
- Comprehensive student directory with multi-field search and filtering by department and semester.
- Complete student lifecycle management (creation, profile view, updates, and deletion).
- Automatic student record resolution and account linkage for self-registered student users.
- Transport tracking (bus and non-bus transit allocation).

### Attendance Management
- Course-level daily attendance marking (Present, Absent, Late).
- Real-time student attendance rate calculation with interactive donut chart visualization.
- Attendance history with status filtering, date navigation, and summary breakdowns.
- Faculty and administrative oversight across course sessions.

### Academic Results and Transcripts
- Examination marks recording with automated letter grade calculation.
- Course-by-course performance tracking and semester filtering.
- Student academic transcripts featuring total marks, grade averages, and course breakdowns.
- Enrolled subject cards displaying active grades and assessment scores.

### Academic Calendar and Events
- Monthly calendar grid with color-coded event indicators and day-by-day agenda inspection.
- Categorized academic events including examinations, holidays, workshops, seminars, and deadlines.
- Multi-day event scheduling with start and end date boundaries and time slots.
- Administrative controls for creating, updating, and removing institution events.

### Leave Management
- Streamlined leave application system for medical, personal, and academic absences.
- Dynamic student record resolution to eliminate application barriers.
- Status workflows tracking pending, approved, and rejected leave requests.
- Administrative review interface for approving or rejecting leave submissions with audit tracking.

### Interface and Theme System
- Built-in dual theme support allowing users to toggle between Warm Editorial (Light) and Luxury Obsidian (Dark).
- Cohesive typography, custom palette tokens, and elevation system.
- Responsive layout supporting both mobile viewports and wide-screen presentations.

## System Roles

### Administrator
- System oversight and role-based permissions.
- Full student directory management.
- Department, faculty, and course creation.
- Student enrollment into academic courses.
- Review and approval of student leave applications.
- Creation and scheduling of institution-wide calendar events.

### Faculty
- Departmental course access and enrollment views.
- Student attendance logging and attendance record reviews.
- Examination marks entry and grade evaluations.
- Timetable and event calendar coordination.

### Student
- Personalized dashboard displaying attendance analytics, subject summaries, and recent activity.
- Enrolled subject details with real-time grade reporting.
- Complete academic transcript review.
- Institutional event calendar and schedule inspection.
- Absence leave application submission and status tracking.

## Repository Structure

```
student-management-app/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js                 Database connection initialization
│   │   │   └── env.js                      Configuration exports
│   │   ├── controllers/
│   │   │   ├── adminDashboardController.js Admin dashboard statistics handler
│   │   │   ├── attendanceController.js     Attendance marking and retrieval handlers
│   │   │   ├── authController.js           Authentication, profile, and session handlers
│   │   │   ├── courseController.js         Course management handlers
│   │   │   ├── dashboardController.js      Student dashboard aggregation handlers
│   │   │   ├── departmentController.js     Department management handlers
│   │   │   ├── enrollmentController.js     Course enrollment handlers
│   │   │   ├── eventController.js          Calendar event handlers
│   │   │   ├── facultyController.js        Faculty management handlers
│   │   │   ├── leaveController.js          Leave request and review handlers
│   │   │   ├── resultController.js         Marks entry and transcript handlers
│   │   │   ├── studentController.js        Student directory and profile handlers
│   │   │   └── userController.js           User administration handlers
│   │   ├── middleware/
│   │   │   ├── auth.js                     Authentication token verification
│   │   │   ├── authorize.js                Role-based access authorization
│   │   │   ├── errorHandler.js             Centralized API error handler
│   │   │   ├── notFound.js                 Catch-all 404 handler
│   │   │   ├── validation.js               Validation result validator
│   │   │   └── *Validation.js              Entity-specific request validation schemas
│   │   ├── models/
│   │   │   ├── Attendance.js               Attendance record schema
│   │   │   ├── Course.js                   Academic course schema
│   │   │   ├── Department.js               Academic department schema
│   │   │   ├── Enrollment.js               Student-to-course enrollment schema
│   │   │   ├── Event.js                    Academic calendar event schema
│   │   │   ├── Faculty.js                  Faculty member profile schema
│   │   │   ├── Leave.js                    Leave application schema
│   │   │   ├── Result.js                   Examination result and grade schema
│   │   │   ├── Student.js                  Student profile and enrollment schema
│   │   │   └── User.js                     System user account and credentials schema
│   │   ├── routes/
│   │   │   ├── adminDashboardRoutes.js     Admin statistics endpoints
│   │   │   ├── attendanceRoutes.js         Attendance management endpoints
│   │   │   ├── authRoutes.js               Authentication and user profile endpoints
│   │   │   ├── courseRoutes.js             Course management endpoints
│   │   │   ├── dashboardRoutes.js          Student dashboard endpoints
│   │   │   ├── departmentRoutes.js         Department management endpoints
│   │   │   ├── enrollmentRoutes.js         Course enrollment endpoints
│   │   │   ├── eventRoutes.js              Calendar event endpoints
│   │   │   ├── facultyRoutes.js            Faculty management endpoints
│   │   │   ├── leaveRoutes.js              Leave application and review endpoints
│   │   │   ├── resultRoutes.js             Results and transcript endpoints
│   │   │   ├── studentRoutes.js            Student CRUD and search endpoints
│   │   │   └── userRoutes.js               User administration endpoints
│   │   ├── scripts/
│   │   │   └── createAdmin.js              Administrative initialization script
│   │   ├── services/
│   │   │   ├── adminDashboardService.js    Admin metrics aggregations
│   │   │   ├── attendanceService.js        Attendance data operations
│   │   │   ├── authService.js              User authentication and account lifecycle
│   │   │   ├── courseService.js            Course data operations
│   │   │   ├── dashboardService.js         Student metrics aggregations
│   │   │   ├── departmentService.js        Department data operations
│   │   │   ├── enrollmentService.js        Enrollment data operations
│   │   │   ├── eventService.js             Calendar event data operations
│   │   │   ├── facultyService.js           Faculty data operations
│   │   │   ├── leaveService.js             Leave application and review operations
│   │   │   ├── resultService.js            Marks calculations and transcript queries
│   │   │   ├── studentService.js           Student CRUD, search, and filtering
│   │   │   └── userService.js              User management operations
│   │   ├── utils/
│   │   │   ├── HttpError.js                Application error wrapper
│   │   │   ├── studentFields.js            Field whitelist definitions
│   │   │   └── token.js                    Token signature and validation helpers
│   │   └── app.js                          Express application setup and middleware wiring
│   └── server.js                           HTTP server entry point
│
└── frontend/
    ├── app/
    │   ├── _layout.js                      Root application providers and global layout
    │   ├── index.js                        Root entry point and session redirect
    │   ├── +not-found.js                   404 fallback route
    │   ├── (auth)/
    │   │   ├── _layout.js                  Authentication route stack layout
    │   │   ├── login.js                    User sign-in screen
    │   │   └── register.js                 Student registration screen
    │   └── (app)/
    │       ├── _layout.js                  Protected tab navigation and header bar
    │       ├── admin.js                    Administrative control panel
    │       ├── attendance.js               Attendance tracking and history screen
    │       ├── calendar.js                 Academic calendar, events, and leave screen
    │       ├── dashboard.js                Personalized role-based dashboard
    │       ├── profile.js                  User profile, credentials, and theme toggle
    │       ├── results.js                  Examination results and transcript screen
    │       └── students/
    │           ├── index.js                Searchable and filterable student directory
    │           ├── new.js                  Student creation form
    │           └── [id]/
    │               ├── index.js            Student detail and management view
    │               └── edit.js             Student update form
    └── src/
        ├── assets/
        │   └── nexora-logo.jpg             Application branding assets
        ├── components/
        │   ├── AppHeader.js                Top app bar with title and navigation controls
        │   ├── AuthLayout.js               Shared layout wrapper for authentication screens
        │   ├── Banner.js                   Notification and alert banner
        │   ├── Button.js                   Themed interactive button component
        │   ├── Card.js                     Themed elevated surface container
        │   ├── DonutChart.js               Radial attendance rate data visualization
        │   ├── EmptyState.js               Placeholder view for empty data collections
        │   ├── ErrorState.js               Error display view with retry actions
        │   ├── FloatingNav.js              Floating bottom tab bar navigation
        │   ├── FormField.js                Labeled form input field with error states
        │   ├── LoadingState.js             Activity indicator view
        │   ├── NavDrawer.js                Side drawer navigation menu
        │   ├── Screen.js                   Base screen wrapper with safe area support
        │   ├── SelectField.js              Dropdown selection component
        │   ├── SemesterPicker.js           Semester selector control
        │   ├── StatCard.js                 Metric display card
        │   ├── StudentCard.js              Student summary card for directory listings
        │   ├── StudentFilters.js           Search, department, and semester filter bar
        │   └── StudentForm.js              Reusable student creation and editing form
        ├── constants/
        │   ├── eventCategories.js          Event category definitions and badge colors
        │   └── theme.js                    Color palettes, typography, spacing, and radii
        ├── contexts/
        │   ├── AuthContext.js              User authentication and session state provider
        │   ├── NoticeContext.js            Global notification and toast alert provider
        │   └── ThemeContext.js             Dual theme management and persistence provider
        ├── hooks/
        │   └── useDebouncedValue.js        Input debounce hook for real-time searches
        ├── layout.js                       Shared viewport presentation wrapper
        └── services/
            ├── adminDashboardService.js    Admin dashboard API client
            ├── api.js                      Core HTTP client wrapper and error parsing
            ├── apiConfig.js                API host resolution
            ├── attendanceService.js        Attendance management API client
            ├── authService.js              Authentication and profile API client
            ├── courseService.js            Course management API client
            ├── dashboardService.js         Dashboard statistics API client
            ├── departmentService.js        Department management API client
            ├── enrollmentService.js        Course enrollment API client
            ├── eventService.js             Calendar and event API client
            ├── facultyService.js           Faculty management API client
            ├── leaveService.js             Leave application and review API client
            ├── resultService.js            Results and transcript API client
            ├── studentService.js           Student directory API client
            ├── tokenStorage.js             Persistent secure session storage
            └── userService.js              User management API client
```

<p align="center">
  <img
    src="https://capsule-render.vercel.app/api?type=waving&color=0:D9B99C,100:F8F2EA&height=120&section=footer&text=Nexora%20Portal&fontSize=24&fontColor=3E2723&animation=fadeIn&fontAlignY=65"
    width="100%"
    alt="Nexora Footer"
  />
</p>
