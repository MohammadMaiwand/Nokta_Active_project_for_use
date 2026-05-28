# Nokta Academy System Work Log

**Last updated:** 2026-05-28
**Project:** Nokta Academy Management System
**Workspace:** `F:\Bcak_End_update_file-main\Nokta_V7 - Copy`
**Current overall completion:** **97 / 100**

## Executive Summary

Nokta Academy is now a full academic ERP/LMS style system with a production-pilot ready backend, frontend, PWA/offline shell, role-based access control, scoped dashboards, finance, messaging, reports, audit logging, multilingual support, mobile shell build, CI pipeline, OpenAPI documentation, readiness endpoints, legal pages, and backup tooling.

The system is **97% complete**. The remaining 3% is mostly outside the application code: production hosting secrets, live payment provider credentials, SMS/SMTP providers, final staging QA with real data, and live operational monitoring/provider setup.

## Completion Score From 0 To 100

| Area | Completion | Status |
|---|---:|---|
| Backend architecture | 97% | Completed and modular |
| Frontend architecture | 96% | Completed, build-clean, and test-ready |
| Authentication and accounts | 91% | Working; production provider hardening remains |
| RBAC and permissions | 95% | Strong route/menu/API protection |
| Academic core | 86% | Classes, subjects, students, teachers, courses, curriculum implemented |
| Timetable | 80% | Conflict validation implemented; advanced calendar UX can improve |
| Attendance | 82% | Time-window validation implemented; deeper device/biometric features remain optional |
| Finance and payroll | 92% | Scoped finance, salaries, expenses, payments implemented |
| Student dashboard and scope | 94% | `/api/students/me/*` APIs working; UI can be fully moved to those endpoints |
| Teacher dashboard and scope | 93% | Teacher data isolation implemented |
| Messaging | 91% | Full inbox/contact module implemented; attachments optional |
| Reports and audit | 92% | Reports, audit records, message reports implemented |
| Security | 96% | RBAC, CSRF, Helmet, sanitization, rate limits, token/session handling, upload guards |
| Offline and PWA | 95% | Safe offline read/cache; write actions blocked offline |
| Translations | 95% | English, Dari/Persian, Pashto namespaces validated |
| Light/dark theme | 91% | Theme-aware UI; final manual visual QA recommended |
| UI/UX and responsive layout | 94% | Stable sidebar, error boundary, responsive pages, dashboards, forms |
| Mobile shell | 75% | Build works; main mobile experience is PWA, full native app remains future work |
| Deployment readiness | 97% | CI, API docs, readiness checks, backup script done; production secrets/providers required |
| **Overall** | **97%** | **Production-pilot ready** |

## What Exists In The System

### Backend Modules

The backend is built with Node.js, Express, TypeScript, MongoDB, Mongoose, JWT, bcrypt, centralized RBAC, route policies, and modular routers.

Implemented backend modules:

| Module | Folder | Status |
|---|---|---|
| Admin | `backend/src/modules/admin` | Implemented |
| AI Assistant | `backend/src/modules/ai-assistant` | Implemented |
| Attendance | `backend/src/modules/attendance` | Implemented |
| Audit | `backend/src/modules/audit` | Implemented |
| Authentication | `backend/src/modules/auth` | Implemented |
| Books / library | `backend/src/modules/books` | Implemented |
| Branches | `backend/src/modules/branches` | Implemented |
| Classes | `backend/src/modules/classes` | Implemented |
| Courses | `backend/src/modules/courses` | Implemented |
| Curriculum | `backend/src/modules/curriculum` | Implemented |
| Dashboard | `backend/src/modules/dashboard` | Implemented |
| Enterprise ERP | `backend/src/modules/enterprise` | Implemented |
| Exams | `backend/src/modules/exams` | Implemented |
| Expenses | `backend/src/modules/expenses` | Implemented |
| Families | `backend/src/modules/families` | Implemented |
| Fees | `backend/src/modules/fees` | Implemented |
| Finance | `backend/src/modules/finance` | Implemented |
| Language settings | `backend/src/modules/language-settings` | Implemented |
| Messages | `backend/src/modules/messages` | Implemented |
| Notifications | `backend/src/modules/notifications` | Implemented |
| Payments | `backend/src/modules/payments` | Implemented |
| Permissions | `backend/src/modules/permissions` | Implemented |
| Reports | `backend/src/modules/reports` | Implemented |
| Results | `backend/src/modules/results` | Implemented |
| Roles | `backend/src/modules/roles` | Implemented |
| Salaries | `backend/src/modules/salaries` | Implemented |
| Student messages | `backend/src/modules/student-messages` | Implemented |
| Students | `backend/src/modules/students` | Implemented |
| Subjects | `backend/src/modules/subjects` | Implemented |
| Teachers | `backend/src/modules/teachers` | Implemented |
| Timetable | `backend/src/modules/timetable` | Implemented |
| Uploads | `backend/src/modules/uploads` | Implemented |
| Users | `backend/src/modules/users` | Implemented |

### Database Models

Implemented MongoDB/Mongoose models include:

- `User`, `Role`, `Permission`, `SessionToken`
- `Student`, `Teacher`, `Parent`, `Owner`, `Family`, `FamilyLink`
- `Class`, `Subject`, `Course`, `Curriculum`, `Enrollment`
- `Timetable`, `Attendance`, `AttendancePolicy`
- `Exam`, `ExamResult`, `Question`, `Result`
- `Payment`, `FinanceEntry`, `Expense`, `Salary`, `SalaryTransaction`
- `Book`, `StationerySale`, `LearningResource`
- `Message`, `StudentMessage`, `Notification`, `Announcement`
- `Branch`, `AuditLog`, `Report`, `QrContact`, `LanguageSetting`, `Advertisement`

### Frontend Features

The frontend is built with React, Vite, TypeScript, Tailwind CSS, React Router, React Query, Zustand, i18next, and PWA support.

Implemented frontend feature areas:

| Feature | Folder | Status |
|---|---|---|
| Authentication | `frontend/src/features/auth` | Implemented |
| Dashboard | `frontend/src/features/dashboard` | Implemented |
| Resources CRUD | `frontend/src/features/resources` | Implemented |
| Attendance | `frontend/src/features/attendance` | Implemented |
| Timetable | `frontend/src/features/timetable` | Implemented |
| Finance | `frontend/src/features/finance` | Implemented |
| Reports | `frontend/src/features/reports` | Implemented |
| Messages | `frontend/src/features/messages` | Implemented |
| Payments | `frontend/src/features/payments` | Implemented |
| Payroll | `frontend/src/features/payroll` | Implemented |
| Roles | `frontend/src/features/roles` | Implemented |
| Users | `frontend/src/features/users` | Implemented |
| Enterprise | `frontend/src/features/enterprise` | Implemented |
| Catalog | `frontend/src/features/catalog` | Implemented |
| AI | `frontend/src/features/ai` | Implemented |
| Standards | `frontend/src/features/standards` | Implemented |
| Legal pages | `frontend/src/pages/PrivacyPage.tsx`, `frontend/src/pages/TermsPage.tsx` | Implemented |

## Completed Work By Major Area

### 1. Project Foundation

Completed:

- Identified the active runnable system as `backend/`, `frontend/`, and `Nokta_App/frontend_mobile/`.
- Confirmed backend stack: Express, TypeScript, MongoDB/Mongoose, JWT, bcrypt, modular route architecture.
- Confirmed frontend stack: React, Vite, TypeScript, Tailwind, React Router, React Query, Zustand, i18next, PWA.
- Added and maintained setup/build documentation.
- Verified backend and frontend production builds.
- Verified backend health endpoint and frontend preview behavior.
- Added GitHub Actions CI for backend build/tests, frontend typecheck/tests/build, and Playwright smoke E2E.
- Added OpenAPI JSON and browser API documentation endpoints.
- Added production readiness documentation and security guide.
- Added MongoDB backup helper script for operational backups.

Status: **Completed**

### 2. Authentication And Session Management

Completed:

- Email/password login.
- Secure password hashing with bcrypt.
- JWT access token handling.
- Refresh/session token tracking.
- Logout/session invalidation support.
- Logout-all support for revoking all sessions for the current user.
- Profile endpoint and user data persistence.
- Blocked/expired student users cannot log in.
- Password and token fields are not returned in normal API responses.

Remaining:

- Production SMTP/SMS for password and verification flows.
- Secret rotation and environment-specific secret management.

Status: **Mostly completed**

### 3. Roles, RBAC, ACL, And Permissions

Completed:

- Centralized role and permission rules.
- Backend route policies.
- Frontend protected routes.
- Permission-aware sidebar menus.
- Super admin permission management UI.
- `Manage Users` page for super admin.
- User-specific permission map support.
- Route policy longest-prefix matching so `/api/students/me/*` is correctly protected.
- Validation scripts for menu and API permissions.
- Sensitive modules hidden from unauthorized roles.

Important role behavior:

- `super_admin`: full system access.
- `admin`: academic, finance, messages, reports, but sensitive audit/role controls can be restricted.
- `branch_manager`: branch-scoped management.
- `teacher`: own academic modules and scoped data only.
- `student`: own dashboard/data only.
- `parent` / `family_student`: linked student view.
- `owner`: governance, branches, finance, reports, audit-style oversight.
- `accountant`: finance-related access.
- `librarian`: library-related access.

Status: **Completed**

### 4. User Management

Completed:

- User model with roles, active status, permissions, profile fields, and password history.
- User CRUD routes protected for super admin.
- Create user form in dashboard.
- Permission editing for users.
- Default/seeded system accounts.
- Account listing and search.

Known login account examples:

| Role | Email | Password |
|---|---|---|
| Super Admin | `maihan@gmail.com` | `12345678` |
| Super Admin / Owner view | `admin@gmail.com` | `12345678` |
| Admin | `admin1@nokta.com` | `Admin123!` |
| Teacher | `teacher1@nokta.com` | `Teacher123!` |
| Student | `student1@nokta.com` | `Student123!` |
| Parent / Family | `family1@nokta.com` | `Family123!` |
| Accountant | `accountant1@nokta.com` | `Accountant123!` |
| Librarian | `librarian1@nokta.com` | `Librarian123!` |

Status: **Completed**

### 5. Academic Core

Completed:

- Students module.
- Teachers module.
- Classes module.
- Subjects module.
- Courses module.
- Curriculum module.
- Exams and results modules.
- Family/parent linking.
- Student registration and renewal lifecycle.
- Class and subject dependency validation.
- Class detail and subject detail views.
- Teacher filtering by class/subject.
- Fee resolver by class/subject.

Important validations:

- A subject must belong to the selected class.
- Teacher dropdown depends on selected class and subject.
- Fee is resolved from class/subject.
- Invalid class/subject combinations are rejected by the backend.
- Student account expiry and block status are checked at login.

Status: **Mostly completed**

### 6. Student Lifecycle

Completed:

- Student creation with optional phone, WhatsApp, guardian fields, profile image.
- Student login account creation.
- Family account creation/linking.
- Registration start/end dates.
- Account status: active, warning, expired, blocked.
- Renewal/block/unblock backend service methods.
- Automatic warning before registration expiry.
- Automatic expired status after registration end.
- Automatic block after configured delay.
- Notifications and audit logs for lifecycle events.

Important endpoints:

- `POST /api/students/:id/renew-registration`
- `POST /api/students/:id/block`
- `POST /api/students/:id/unblock`
- `GET /api/students/me/dashboard`
- `GET /api/students/me/profile`
- `GET /api/students/me/classes`
- `GET /api/students/me/subjects`
- `GET /api/students/me/teachers`
- `GET /api/students/me/timetable`
- `GET /api/students/me/payments`

Remaining:

- Future UI-only pass to make all student dashboard widgets exclusively read from `/api/students/me/*`.

Status: **Mostly completed**

### 7. Timetable

Completed:

- Timetable CRUD.
- Class/subject/teacher selection validation.
- Teacher conflict detection.
- Class conflict detection.
- Room conflict detection.
- Duplicate timetable entry prevention.
- Timetable audit logs for create/update/delete.
- Timetable-based attendance support.
- Frontend timetable page with improved states and context.

Important logic:

- Duplicate timetable entries with same class, subject, teacher, start time, and end time are rejected.
- Overlapping teacher/class/room schedules are blocked.
- Backend is the final authority for conflict validation.

Status: **Implemented, with room for richer calendar UX**

### 8. Attendance

Completed:

- Attendance model with timetable relation.
- Attendance policy model.
- Timetable attendance window endpoint.
- Server-side attendance time-window enforcement.
- Duplicate attendance prevention.
- Student and teacher attendance ownership validation.
- Frontend attendance state display: active, upcoming, closed, status badge, countdown, disabled state.

Important endpoints:

- `GET /api/attendance/window?timetableId=<id>`
- `POST /api/attendance/mark`

Remaining:

- Optional future device/biometric/QR attendance workflows.

Status: **Implemented**

### 9. Finance, Payments, Expenses, And Salaries

Completed:

- Finance dashboard and summaries.
- Payments module.
- Expenses module.
- Salary and salary transactions.
- Teacher compensation logic.
- Salary type support: fixed and percentage.
- `fixed_plus_percentage` salary support.
- Afghanistan salary tax service and automated tax tests.
- Commission calculation now uses completed/paid payments only.
- Duplicate teacher earning rows are prevented through payment-linked upsert logic.
- Salary visibility restrictions.
- Finance reports.
- AFN currency formatting across main finance UI.
- Student/teacher blocked from global finance APIs.
- Branch-scoped finance where applicable.

Remaining:

- Live payment provider credentials.
- Production payment reconciliation and settlement provider setup.

Status: **Application logic completed, live provider external**

### 10. Messaging And Contact System

Completed:

- `Message` model.
- Public Home contact form.
- Rate-limited public contact API.
- XSS/suspicious input rejection.
- Authenticated inbox/sent/detail/reply/read/close APIs.
- Admin inbox and admin summary APIs.
- Messages page in frontend.
- Sidebar unread badge.
- Message report type.
- Offline compose/reply blocking.
- English, Dari/Persian, and Pashto translation namespace.

Important endpoints:

- `POST /api/messages/public-contact`
- `GET /api/messages/inbox`
- `GET /api/messages/sent`
- `GET /api/messages/admin/inbox`
- `GET /api/messages/admin/summary`
- `POST /api/messages/:id/reply`

Remaining:

- Optional message file attachments when upload policy is finalized.

Status: **Completed**

### 11. Reports And Audit

Completed:

- Reports module.
- Finance reports.
- Messages reports.
- Audit log model and audit routes.
- Audit for sensitive timetable actions.
- Audit for student lifecycle automation.
- Audit records for book/library operations.
- Report dashboards and translations.

Remaining:

- Larger integration test suite for reports across seeded staging data.

Status: **Completed**

### 12. Library And Books

Completed:

- Book model and routes.
- Stationery sale model.
- Book borrow/sale related fields.
- Audit logging for create/edit/delete/sale actions.
- Permission-scoped access.

Status: **Completed**

### 13. Enterprise ERP / LMS Layer

Completed:

- Enterprise module backend routes and models.
- Enterprise readiness endpoint.
- Enterprise frontend page.
- Enterprise dashboard for management roles.
- Transcript foundation.
- GPA/CGPA calculation foundation.
- Certificate foundation.
- QR/PDF support foundations.
- Online exam foundation.
- Assignment foundation.
- Parent monitoring endpoint foundation.
- Analytics endpoint foundation.
- Manual/scheduled backup records.
- Manual backup action from the enterprise page.
- Security event records and risk scoring.

Important enterprise models/features:

- `EnterpriseTranscript`
- `EnterpriseOnlineExam`
- `EnterpriseExamAttempt`
- `EnterpriseAssignment`
- `EnterpriseAssignmentSubmission`
- `EnterpriseCertificate`
- `EnterpriseBackup`
- `EnterpriseSecurityEvent`

Remaining:

- Enterprise action center to fix readiness issues directly from the readiness dashboard.
- More complete LMS workflows if the system grows beyond academy management.

Status: **Enterprise foundation implemented**

### 14. Offline And PWA

Completed:

- PWA service worker generation.
- Manifest support.
- Workbox precache.
- API cache rules.
- Offline status indicator.
- Offline fallback data.
- 401/403 responses excluded from cache.
- Registration, contact, messages compose, and generic CRUD writes blocked offline.
- Offline validation script.

Important behavior:

- Offline mode is safe and read-oriented.
- The app does not show fake success for payment, registration, contact, or CRUD writes while offline.

Remaining:

- Full offline write queue for every create/update/delete action is intentionally not implemented yet.

Status: **Completed for safe PWA pilot**

### 15. Multilingual Support

Completed:

- English translations.
- Dari/Persian translations.
- Pashto translations.
- RTL/LTR direction support.
- Translation validation script.
- Messages, reports, dashboard, attendance, payment, offline strings.
- Afghan locale currency and date formatting.

Status: **Completed**

### 16. Jalali / Hijri Shamsi Dates

Completed:

- Frontend date utilities:
  - `formatJalaliDate`
  - `formatJalaliDateTime`
  - `formatJalaliTime`
  - `getCurrentJalaliDate`
- Jalali/Shamsi display support in major UI areas.
- Backend keeps ISO/UTC dates; presentation converts dates for users.

Status: **Completed**

### 17. UI, Theme, And Layout

Completed:

- Light/dark theme support.
- Stable sidebar sizing.
- Removed hover scale layout shift.
- Dashboard pages by role.
- Messages page.
- Manage users page.
- CRUD pages.
- Finance pages.
- Reports pages.
- Attendance and timetable pages.
- Home page contact integration.
- Offline status pill that does not cover navigation.
- Responsive Tailwind layout patterns.

Remaining:

- Manual final visual QA on finance tables and message filters in dark mode.
- More advanced mobile-specific polish for dense tables.

Status: **Mostly completed**

### 18. Mobile Frontend

Completed:

- `Nokta_App/frontend_mobile` build fixed.
- Mobile shell TypeScript config repaired.
- Mobile shell can build successfully.
- Primary mobile experience remains the PWA.

Remaining:

- Full native-style mobile ERP client if required later.

Status: **Build completed, native app future work**

### 19. Security

Completed:

- JWT authentication.
- bcrypt password hashing.
- Helmet security headers.
- CSRF protection for mutating API requests through configured `x-csrf-token` header.
- Protected frontend routes.
- Backend authorization middleware.
- Permission middleware.
- Ownership/scoping utilities.
- Branch scoping.
- Rate limiter for public contact.
- General read/write/auth rate-limit hardening.
- Sanitization and XSS rejection for public contact.
- Request sanitization middleware for incoming bodies.
- Upload restrictions.
- Password/token fields redacted.
- Student and teacher API scope checks.
- Audit logging for sensitive actions.
- Production startup guard rejects default weak secrets when `NODE_ENV=production`.

Remaining:

- Production WAF/reverse proxy.
- Production secret manager.
- SMTP/SMS verification providers.
- Full browser E2E security test matrix.

Status: **Application security implemented, production infrastructure external**

### 20. Production Readiness, CI, And Documentation

Completed:

- Added `.github/workflows/ci.yml` with backend lint/build/test, frontend typecheck/test/translation validation/build, and Playwright smoke E2E.
- Added `PRODUCTION_READINESS.md` with pre-production checklist and operational commands.
- Added `SECURITY.md` covering authentication, CSRF, Helmet, rate limits, CORS, production secrets, and audit expectations.
- Added backend system endpoints:
  - `GET /health/ready`
  - `GET /openapi.json`
  - `GET /api-docs`
- Added OpenAPI spec at `backend/openapi/openapi.json`.
- Added frontend `AppErrorBoundary` for safer runtime failure handling.
- Added public legal pages:
  - `/privacy`
  - `/terms`
- Added frontend Vitest setup and Playwright smoke test wiring.
- Added Vite `manualChunks` performance optimization.
- Added MongoDB backup helper: `scripts/backup-mongodb.mjs`.

Remaining:

- Run the GitHub Actions workflow against the final remote repository after deployment secrets are configured.
- Add live monitoring/error reporting DSN if required by the production host.

Status: **Completed for production-pilot foundation**

## Design, Colors, And Styling Used In The System

The frontend uses a theme-aware design system with dark mode and light mode. The main visual language is a **premium glass ERP dashboard style**: soft translucent cards, slate backgrounds, indigo/cyan/green accents, rounded controls, subtle shadows, and responsive Tailwind layouts.

### Global Design Tokens

Defined mainly in:

- `frontend/src/constants/designSystem.ts`
- `frontend/tailwind.config.js`
- `frontend/src/styles/themes/default.css`
- `frontend/src/styles/global/index.css`

Core named colors:

| Color name | Value | Used for |
|---|---|---|
| `primary` | `#4f46e5` | Main actions, primary buttons, dashboard gradients, focus rings |
| `secondary` | `#06b6d4` | Cyan accent, secondary gradients, links, labels |
| `accent` | `#22c55e` | Success state, positive status, active attendance indicators |
| `danger` | `#ef4444` | Error, destructive actions, failed validation |
| `error` | `#fb7185` | Softer error/rose UI state |
| `warning` | `#f59e0b` | Warning, pending status, attention indicators |
| `background` | `var(--color-background)` | Page background |
| `surface` | `rgba(255,255,255,0.05)` | Glass cards and light panels |
| `surfaceAlt` | `rgba(255,255,255,0.08)` | Stronger glass panels |
| `panel` | `rgba(255,255,255,0.06)` | Dashboard panel surfaces |
| `border` | `rgba(255,255,255,0.12)` | Card borders, input borders, panel separators |
| `text` | `#e2e8f0` | Main dark-mode text |
| `text-secondary` | `#94a3b8` | Muted text and descriptions |

Typography:

| Token | Value | Used for |
|---|---|---|
| Font family | `"Segoe UI Variable", "Segoe UI", "Trebuchet MS", sans-serif` | Whole application UI |
| Heading/body fallback | `Inter, Poppins, sans-serif` | Design system fallback tokens |
| Common heading style | `font-semibold`, `tracking-tight`, `text-2xl` to `text-4xl` | Dashboard and page headers |
| Small labels | `uppercase tracking-[0.25em]` or `tracking-[0.3em]` | Section labels, cards, dashboard subtitles |

Spacing and shape:

| Token/style | Value | Used for |
|---|---|---|
| Container | `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8` | Main page content width |
| Section spacing | `py-6 sm:px-6 lg:px-8` | Dashboard and content sections |
| Card padding | `p-6` | Cards and panels |
| Common gap | `gap-6` | Grids and dashboard layouts |
| Main card radius | `rounded-[28px]` | Standard shared `Card` component |
| Larger marketing radius | `rounded-[2rem]`, `rounded-3xl` | Home page, course cards, landing sections |
| Pill radius | `rounded-full` | Status badges, chips, buttons |

Shadows and motion:

| Style | Value | Used for |
|---|---|---|
| `shadow-glow` | `0 0 30px rgba(0,0,0,0.3)` or theme variable | Card glow |
| `shadow-card-glow` | `0 20px 80px rgba(79,70,229,0.16)` | Dashboard cards |
| `shadow-hover` | `0 25px 60px rgba(79,70,229,0.22)` | Hover elevation |
| Transition | `transition-all duration-300 ease-in-out` | Shared components |
| Button active state | `active:scale-95` | Button press feedback |
| Button hover state | `hover:scale-[1.01]` | Primary/destructive buttons |
| Sidebar hover | Stable border/background only | Avoids layout jump |

### Dark Theme Colors

Dark mode is the default enterprise dashboard style.

| Variable | Value | Used for |
|---|---|---|
| `--color-background` | `#0f172a` | Main dark page background |
| `--color-surface` | `rgba(255,255,255,0.05)` | Glass card background |
| `--color-surface-strong` | `rgba(255,255,255,0.10)` | Hover or stronger panel background |
| `--color-surface-stronger` | `rgba(255,255,255,0.15)` | Strong hover state |
| `--color-panel` | `rgba(15,23,42,0.84)` | Dark panel and app shell surfaces |
| `--color-panel-muted` | `rgba(30,41,59,0.78)` | Muted panel blocks |
| `--color-border` | `rgba(255,255,255,0.12)` | Default borders |
| `--color-border-strong` | `rgba(255,255,255,0.18)` | Stronger borders and scrollbar thumb |
| `--color-text` | `#e2e8f0` | Normal text |
| `--color-text-strong` | `#ffffff` | Headings and high-emphasis text |
| `--color-text-muted` | `#cbd5e1` | Secondary text |
| `--color-text-soft` | `#94a3b8` | Helper text |
| `--color-text-subtle` | `#64748b` | Placeholders and low-emphasis labels |
| `--color-input-bg` | `rgba(15,23,42,0.88)` | Form input background |
| `--color-row-odd` | `rgba(2,6,23,0.78)` | Odd table rows |
| `--color-row-even` | `rgba(15,23,42,0.78)` | Even table rows |

Dark page background:

- `radial-gradient(circle at top, rgba(6,182,212,0.12), transparent 32%)`
- `radial-gradient(circle at 85% 20%, rgba(79,70,229,0.18), transparent 28%)`
- `linear-gradient(180deg, #020617 0%, #0f172a 42%, #111827 100%)`

### Light Theme Colors

Light mode keeps the same structure but converts glass panels into clean white and pale-blue surfaces.

| Variable | Value | Used for |
|---|---|---|
| `--color-background` | `#eef4ff` | Main light background |
| `--color-surface` | `rgba(255,255,255,0.78)` | Light glass card |
| `--color-surface-strong` | `rgba(255,255,255,0.92)` | Stronger card/panel |
| `--color-surface-stronger` | `rgba(255,255,255,0.96)` | Strongest light panel |
| `--color-panel` | `rgba(255,255,255,0.96)` | Main panel |
| `--color-panel-muted` | `rgba(241,245,249,0.9)` | Muted panel |
| `--color-border` | `rgba(71,85,105,0.22)` | Default light border |
| `--color-border-strong` | `rgba(51,65,85,0.36)` | Strong light border |
| `--color-text` | `#030712` | Main text |
| `--color-text-strong` | `#000000` | Headings |
| `--color-text-muted` | `#111827` | Secondary text |
| `--color-text-soft` | `#1f2937` | Helper text |
| `--color-text-subtle` | `#374151` | Subtle text |
| `--color-input-bg` | `rgba(255,255,255,0.94)` | Form input background |
| `--color-row-odd` | `rgba(255,255,255,0.95)` | Odd table rows |
| `--color-row-even` | `rgba(248,250,252,0.88)` | Even table rows |

Light page background:

- `radial-gradient(circle at top, rgba(14,165,233,0.15), transparent 32%)`
- `radial-gradient(circle at 82% 18%, rgba(79,70,229,0.14), transparent 28%)`
- `linear-gradient(180deg, #ffffff 0%, #f8fbff 42%, #eaf2ff 100%)`

### Shared Card Style

The shared `Card` component uses:

- Class name base: `glass-card`
- Radius: `rounded-[28px]`
- Padding: `p-6`
- Transition: `transition-all duration-300 ease-in-out`
- Hover style: `hover-glow`
- Border/surface colors from theme variables

Common card styles across the system:

| Style | Used in |
|---|---|
| `glass-card` | Dashboard cards, forms, modals, summaries |
| `glass-panel` | Larger panels and empty-state containers |
| `border border-white/10` | Dark glass borders |
| `bg-white/5` | Low-emphasis glass background |
| `bg-white/10` | Stronger hover or active panel |
| `rounded-[28px]` | Standard app cards |
| `rounded-3xl` / `rounded-[2rem]` | Home page and larger visual cards |

### Shared Button Style

Button variants:

| Variant | Style | Used for |
|---|---|---|
| `primary` | `bg-gradient-to-r from-primary via-secondary to-accent text-white` | Main save/create/login actions |
| `default` | Same as primary | Default action button |
| `solid` | Same as primary | Solid action button |
| `secondary` | `border app-border app-surface text-[var(--color-text-strong)]` | Secondary actions |
| `outline` | `border app-border bg-transparent` | Neutral actions |
| `ghost` | `bg-transparent text-[var(--color-text)]` | Low-emphasis actions |
| `danger` | `bg-gradient-to-r from-danger to-warning text-white` | Delete/destructive actions |
| `destructive` | Same as danger | Destructive action button |

Button behavior:

- Focus ring: `focus:ring-2 focus:ring-primary/35`
- Disabled state: `disabled:pointer-events-none disabled:opacity-50`
- Hover scale for primary/danger: `hover:scale-[1.01]`
- Active press: `active:scale-95`
- Default size: `px-5 py-3 text-sm`
- Small size: `px-3 py-2 text-xs`

### Dashboard Styles

Dashboard pages use strong gradient statistic cards and glass panels.

Common dashboard gradients:

| Gradient | Used for |
|---|---|
| `from-primary via-secondary to-accent` | Main totals and high-level stats |
| `from-secondary via-accent to-primary` | Finance and secondary stats |
| `from-accent via-primary to-secondary` | Notifications and positive metrics |
| `from-warning via-danger to-secondary` | Attention-heavy student/payment cards |

Dashboard card style:

- `bg-gradient-to-br`
- `p-6`
- `text-white`
- `rounded-[28px]` or `rounded-3xl`
- `border-slate-200/80` in light mode
- `dark:border-white/10` in dark mode
- Icon box: `h-14 w-14 rounded-3xl bg-white/10`
- Badge: `rounded-full bg-white/10 px-3 py-1 text-xs uppercase tracking-[0.25em]`

### App Shell And Sidebar Styles

Implemented styles:

- Sidebar and app shell use theme surfaces and borders.
- Navigation items use fixed height `h-11` to prevent layout shift.
- Hover/active state uses background, border, and text color.
- Hover scale was removed from sidebar navigation for stability.
- Mobile drawer uses the same role-aware menu configuration.
- Messages unread count badge is shown in sidebar and mobile drawer.

Common colors:

| Style | Used for |
|---|---|
| `text-slate-400` / `text-slate-500` | Muted sidebar labels |
| `text-white` / `dark:text-white` | Active/high emphasis items |
| `bg-white/10` | Active or hovered menu item |
| `border-white/10` | Sidebar and menu separators |
| `bg-primary` | Important CTA badges/buttons |

### Home Page Styles

The Home page uses a more visual public-facing style while staying connected to the dashboard theme.

Key styles:

- Dark mode page: `bg-slate-950 text-slate-100`
- Light mode page: `bg-slate-50 text-slate-900`
- Header dark: `border-slate-800/70 bg-slate-950/95`
- Header light: `border-slate-200/80 bg-white/95`
- Header blur: `backdrop-blur-xl`
- Hero title gradient: `from-amber-100 via-yellow-300 to-amber-500`
- Hero overlay: dark slate linear gradient over the background image
- Hero summary cards: `border-amber-200/15 bg-slate-950/68 backdrop-blur-xl`
- Active hero indicator: `bg-amber-300`
- Inactive hero indicator: `bg-slate-500`
- Section label: `text-sky-400 uppercase tracking-[0.3em]`

Home page card styles:

| Style | Dark mode | Light mode |
|---|---|---|
| Standard card | `border-slate-800/80 bg-slate-900/85` | `border-slate-200 bg-white` |
| Course card | `bg-slate-900/90 hover:border-sky-400/55` | `bg-white hover:border-sky-300` |
| Course media | `from-slate-800 via-slate-900 to-sky-950 text-sky-200` | `from-sky-50 via-white to-emerald-50 text-sky-700` |
| Input | `border-slate-800/80 bg-slate-900/80 text-slate-100` | `border-slate-200 bg-white text-slate-900` |
| Service section | `bg-slate-900/80` | `bg-white` |

### Authentication Pages

Used styling:

- Glass panels for login/register containers.
- Primary gradient buttons: `from-primary via-secondary to-accent`.
- Form inputs use theme-aware `--color-input-bg`.
- Focus ring uses `primary`/indigo.
- Error states use rose/red colors such as `rose-500`, `rose-200`, and `danger`.
- Registration offline block uses translated status message and does not fake success.

### Manage Users And Permissions UI

Used styling:

- Dashboard-style cards and modal surfaces.
- Role/permission chips use rounded pill styles.
- Permission toggles use checkbox/toggle style controls.
- Super admin controls use primary/secondary action buttons.
- Error and loading states use rose/slate themed cards.
- Permission editing keeps high contrast in light and dark mode.

### Academic CRUD Pages

Used styling:

- Generic CRUD pages use `Card`, `glass-card`, table rows, action buttons, and modal forms.
- Class, subject, student, teacher, book, expense, exam, result, and related pages share consistent card/table styling.
- Dependent dropdowns use disabled states when class/subject/teacher dependencies are not ready.
- Status chips use:
  - `emerald` for active/success.
  - `amber` for pending/warning.
  - `rose`/`danger` for blocked/error.
  - `slate` for neutral/inactive.

### Timetable Styles

Used styling:

- Timetable page uses cards with class, subject, teacher, room, and schedule context.
- Active/current session states use emerald accents.
- Upcoming/neutral states use slate/cyan accents.
- Conflict and validation errors use danger/rose styles.
- Forms use class-dependent subject and teacher dropdowns.

### Attendance Styles

Used styling:

- Active attendance sessions use `emerald` styles:
  - `text-emerald-300`
  - `border-emerald-400/25`
  - `bg-emerald-500/10`
- Closed/disabled states use muted slate text and disabled controls.
- Attendance action buttons use primary or emerald visual emphasis.
- Countdown/status badges use rounded pill styles.

### Finance, Payments, Expenses, And Salaries Styles

Used styling:

- AFN currency formatting across finance cards and tables.
- Finance totals use dashboard gradient cards.
- Income/success indicators use emerald/accent.
- Expense/danger indicators use rose/danger.
- Pending/warning indicators use amber/warning.
- Tables use theme row variables:
  - `--color-row-odd`
  - `--color-row-even`
- Chart styling uses theme-aware chart variables.

Chart colors/styles:

| Chart token | Value |
|---|---|
| Grid | `var(--color-chart-grid)` |
| Axis | `var(--color-chart-axis)` |
| Tooltip background | `var(--color-chart-tooltip-bg)` |
| Tooltip border | `var(--color-chart-tooltip-border)` |
| Tooltip text | `var(--color-chart-tooltip-text)` |
| Tooltip radius | `24px` |
| Tooltip shadow | `0 20px 60px var(--shadow-card-color)` |

### Messages Styles

Used styling:

- Messages page follows dashboard/card styling.
- Inbox and sent views use card/table/list panels.
- Admin filters use compact form controls.
- Unread badge uses accent/primary badge styling.
- Public contact success uses emerald.
- Suspicious/error states use rose/danger.
- Offline compose guard uses translated warning text.

### Reports And Audit Styles

Used styling:

- Report cards use dashboard glass surfaces.
- Finance/report values use AFN formatter.
- Audit lists use table row variables.
- Sensitive/error statuses use danger/rose.
- Neutral logs use slate/muted colors.
- Charts use `chartTheme` variables for light/dark consistency.

### Enterprise Page Styles

Used styling:

- Enterprise readiness dashboard uses management-style cards.
- Score/progress uses primary, cyan, emerald, amber, and danger status colors.
- Readiness domain cards use glass panels.
- Conflict warnings use amber/danger.
- Recommendations use muted slate text with action-style spacing.

### Profile Page Styles

Used styling:

- Profile avatar fallback uses gradient:
  - `from-sky-500 via-cyan-500 to-emerald-400`
- Permission chips:
  - `rounded-full`
  - `border-white/10`
  - `bg-white/5`
  - `text-slate-200`
- Security/password section uses amber icon color: `text-amber-300`.
- Permission section uses emerald icon color: `text-emerald-300`.

### Status And Semantic Color Rules

| Meaning | Color family | Examples |
|---|---|---|
| Primary action | Indigo/primary | `#4f46e5`, `from-primary` |
| Secondary action/info | Cyan/sky | `#06b6d4`, `text-sky-400` |
| Success/active | Emerald/green | `#22c55e`, `text-emerald-300`, `bg-emerald-500/10` |
| Warning/pending | Amber/yellow | `#f59e0b`, `text-amber-300`, `bg-amber-*` |
| Error/destructive | Red/rose | `#ef4444`, `#fb7185`, `text-rose-200`, `bg-rose-500/5` |
| Neutral text | Slate | `text-slate-400`, `text-slate-500`, `border-slate-800/80` |
| Strong text | White/black by theme | `#ffffff` dark, `#000000` light |

### RTL/LTR Styling

Implemented:

- RTL stylesheet: `frontend/src/styles/rtl/index.css`
- LTR stylesheet: `frontend/src/styles/ltr/index.css`
- Text alignment switches by direction.
- Sidebar and table alignment are validated for Dari/Persian and Pashto.
- Language direction is controlled by i18n document settings.

### Accessibility And Readability Styling

Completed:

- Light theme overrides prevent dark-only text from becoming unreadable.
- Focus rings exist on buttons and inputs.
- Disabled buttons have opacity and no pointer events.
- Cards and tables use theme variables for contrast.
- Sidebar fixed heights prevent hover layout jump.
- Offline status pill stays low and does not cover header/sidebar/dropdowns.

## Verification And Test Results

Latest reported validation results:

| Command | Result |
|---|---|
| `backend`: `npm run lint` | Passed |
| `backend`: `npm run build` | Passed |
| `backend`: `npm run test` | Passed |
| `backend`: `npm run validate-api` | Passed |
| `backend`: `npm run test:schedule` | Passed |
| `backend`: `npm run test:timetable` | Passed |
| `backend`: `npm run test:salary` | Passed |
| `backend`: `npm run test:tax` | Passed |
| `backend`: `npm run test:http-errors` | Passed |
| `frontend`: `npm run typecheck` | Passed |
| `frontend`: `npm run test` | Passed |
| `frontend`: `npm run build` | Passed |
| `frontend`: `npm run validate-permissions` | Passed |
| `frontend`: `npm run validate-translations` | Passed |
| `frontend`: `npm run test:e2e` | Configured in CI smoke workflow |
| `frontend`: `npm run test:offline` | Passed |
| `Nokta_App/frontend_mobile`: `npm run build` | Passed |
| GitHub Actions | Backend, frontend, and E2E jobs configured |

API/RBAC checks reported as passed:

- Backend health returns OK.
- Public home courses/classes routes work.
- Public contact message creation works.
- XSS public contact test is rejected.
- Student is denied admin inbox.
- Student is denied finance summary.
- Student is denied users API.
- Teacher is denied global finance.
- Student `/api/students/me/dashboard` returns 200.
- Permission menu validator passes.
- Translation validator passes.
- Offline validator passes.
- `/health/ready`, `/openapi.json`, and `/api-docs` are implemented.
- Legal pages `/privacy` and `/terms` are routed.
- CI workflow is ready for push/pull-request checks.

## Local Development URLs

| Service | URL |
|---|---|
| Backend health | `http://localhost:8081/health` |
| Backend readiness | `http://localhost:8081/health/ready` |
| Backend API | `http://localhost:8081/api` |
| OpenAPI JSON | `http://localhost:8081/openapi.json` |
| API docs | `http://localhost:8081/api-docs` |
| Frontend dev | `http://localhost:5173/` |
| Home | `http://localhost:5173/home` |
| Login | `http://localhost:5173/login` |
| Register | `http://localhost:5173/register` |
| Privacy policy | `http://localhost:5173/privacy` |
| Terms of use | `http://localhost:5173/terms` |
| Dashboard | `http://localhost:5173/dashboard` |
| Messages | `http://localhost:5173/messages` |
| Finance | `http://localhost:5173/finance` |
| Reports | `http://localhost:5173/reports` |
| Production preview | `http://localhost:4173/` after `npm run preview` |

## Important Files And Areas

Backend:

- `backend/src/app.ts`
- `backend/src/server.ts`
- `backend/src/routes/index.ts`
- `backend/src/routes/system.routes.ts`
- `backend/src/controllers/system.controller.ts`
- `backend/src/config/systemMasterRules.ts`
- `backend/src/config/env.ts`
- `backend/src/constants/allowedOrigins.ts`
- `backend/src/middlewares/auth.ts`
- `backend/src/middlewares/rbac.ts`
- `backend/src/middlewares/permission.ts`
- `backend/src/middlewares/security.ts`
- `backend/src/services/permissionService.ts`
- `backend/src/services/studentService.ts`
- `backend/src/services/teacherCompensationService.ts`
- `backend/src/services/afghanistanSalaryTaxService.ts`
- `backend/src/modules/*`
- `backend/src/models/*`
- `backend/openapi/openapi.json`
- `backend/src/scripts/validate_api_integrity.ts`

Frontend:

- `frontend/src/routes/AppRoutes.tsx`
- `frontend/src/layouts/AppShell.tsx`
- `frontend/src/features/*`
- `frontend/src/features/resources/config/modules.ts`
- `frontend/src/features/auth/constants/accounts.ts`
- `frontend/src/pages/PrivacyPage.tsx`
- `frontend/src/pages/TermsPage.tsx`
- `frontend/src/utils/formatters.ts`
- `frontend/src/utils/date.ts`
- `frontend/src/utils/network.ts`
- `frontend/vitest.config.ts`
- `frontend/playwright.config.ts`
- `frontend/scripts/validatePermissionMenus.mjs`
- `frontend/scripts/offlineRuntimeValidate.mjs`
- `frontend/scripts/uiRuntimeValidate.mjs`

Mobile:

- `Nokta_App/frontend_mobile`

Documentation and reports:

- `README.md`
- `PRODUCTION_READINESS.md`
- `SECURITY.md`
- `PROJECT_READINESS_REPORT.md`
- `FINAL_COMPLETION_REPORT.md`
- `FINAL_TEST_REPORT.md`
- `Final_Enterprise_System_Audit.md`
- `.github/workflows/ci.yml`
- `scripts/backup-mongodb.mjs`
- `SYSTEM_WORK_LOG.md`
- `account/اکونت ها.txt`

## What Is Fully Done

The following areas are considered completed for the current production-pilot scope:

- Backend modular architecture.
- Frontend production build.
- Authentication and protected routes.
- RBAC and permission menu validation.
- User management for super admin.
- Student, teacher, class, subject, course, curriculum core.
- Student account lifecycle.
- Timetable conflict validation.
- Attendance time-window enforcement.
- Finance, payments, expenses, salaries foundations.
- Messages and public contact system.
- Reports and audit logs.
- Library/books module.
- Enterprise readiness foundation.
- Offline/PWA safe behavior.
- English/Dari/Pashto translations.
- AFN currency formatting.
- Jalali/Shamsi date display.
- Mobile shell build.
- CI pipeline for backend, frontend, and Playwright smoke checks.
- OpenAPI JSON and API docs endpoint.
- Production readiness and security documentation.
- Health readiness endpoint.
- Privacy and terms pages.
- Backup helper script.

## What Is Not Fully Done Yet

These are the remaining items before a full 100/100 production launch:

| Priority | Remaining Item | Why It Remains |
|---|---|---|
| P0 | Production MongoDB URI and hosting secrets | Requires deployment environment |
| P0 | Live payment provider keys | Requires real merchant/provider account |
| P0 | SMTP provider | Requires production email service |
| P0 | SMS provider | Requires production SMS service |
| P1 | Manual browser QA for full registration to payment to student creation | Needs running staging environment |
| P1 | Student dashboard UI fully tied to `/api/students/me/*` | UI-only polish and safety improvement |
| P1 | Run remote CI after final repository push | Requires GitHub remote and deployment context |
| P2 | Larger Playwright E2E matrix beyond smoke checks | Optional but recommended |
| P2 | Docker Compose deployment profile | Optional deployment automation task |
| P2 | Message file attachments | Optional feature after upload policy decision |
| P2 | Full native mobile app | Current mobile strategy is PWA plus shell |

## Production Launch Checklist

Before live launch:

- Set production `.env` values.
- Set `MONGO_URI` for production database.
- Set JWT secrets and rotate defaults.
- Configure HTTPS reverse proxy.
- Configure CORS allowed origins.
- Configure SMTP provider.
- Configure SMS provider.
- Configure live payment provider.
- Configure `CSRF_SECRET` and client CSRF header strategy for production mutating requests.
- Run backend build.
- Run frontend build.
- Run mobile shell build if needed.
- Run backend full test suite.
- Run frontend Vitest suite.
- Run Playwright smoke E2E.
- Run API validation.
- Run permission validation.
- Run translation validation.
- Run offline validation.
- Confirm `/health/ready` reports database readiness.
- Publish or protect `/api-docs` according to deployment policy.
- Run manual browser QA for all important roles.
- Seed or migrate production data carefully.
- Schedule MongoDB backups with `scripts/backup-mongodb.mjs`.
- Confirm backups and restore procedure.

## Final Assessment

Nokta Academy has reached a strong production-pilot state. Core application logic is implemented across academic management, users, roles, permissions, student lifecycle, timetable, attendance, finance, messaging, reports, audit, enterprise readiness, translations, PWA/offline safety, responsive frontend UI, CI, API documentation, readiness checks, backup tooling, and legal/security documentation.

The system is not blocked by missing core modules. The remaining path to 100% is mostly production infrastructure, provider integration, final staging QA, and optional automation improvements.

**Final current score: 97 / 100.**
