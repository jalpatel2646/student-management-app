# App Pages and UI Inventory

## Auth Flow
- `/` (`app/index.js`): Session restore redirect.
- `/login` (`app/(auth)/login.js`): Email/password login form, validation, error banner, link to register.
- `/register` (`app/(auth)/register.js`): Name, email, password, confirm password form, validation, error banner, link to login.

## Main App
- `/dashboard` (`app/(app)/dashboard.js`): Profile card, campus stats, admin overview (admin), faculty courses, student attendance/results, action buttons (students, attendance, results, manage, profile, sign out).
- `/admin` (`app/(app)/admin.js`): Department/faculty/course/enrollment management cards, selector chips, create forms, delete rows.
- `/attendance` (`app/(app)/attendance.js`): Mark attendance form (admin/faculty), history filters, summary.
- `/results` (`app/(app)/results.js`): Record marks form (admin/faculty), result history, transcript.
- `/profile` (`app/(app)/profile.js`): Update name/email, change password, sign out.
- `/students` (`app/(app)/students/index.js`): Search/filter list, add button (admin), student cards, empty/error states.
- `/students/new` (`app/(app)/students/new.js`): Shared student form, submit/cancel.
- `/students/[id]` (`app/(app)/students/[id]/index.js`): Profile card, contact details, attendance summary, edit/delete (admin).
- `/students/[id]/edit` (`app/(app)/students/[id]/edit.js`): Shared student form pre-filled, submit/cancel.
- `+not-found` (`app/+not-found.js`): 404 screen.

## Shared Components
- `AuthLayout`, `Banner`, `Button`, `Card`, `EmptyState`, `ErrorState`, `FormField`, `LoadingState`, `Screen`, `StatCard`, `StudentCard`, `StudentFilters`, `SemesterPicker`.

## State/Context
- `AuthContext`: session, login, register, logout, user role.
- `NoticeContext`: global success/error notices.

## Theme
- `constants/theme.js`: colors, spacing, typography, radii, shadows, layout.
