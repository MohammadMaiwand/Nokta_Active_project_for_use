# Staging QA Checklist

## Identity and Access
- Login with `super_admin`, `admin`, `teacher`, `student`, `parent`, `owner`, `branch_manager`.
- Confirm forbidden pages return access denied for unauthorized roles.
- Verify logout and session refresh flows.

## Core Operations
- Create student and verify class/subject/teacher linkage.
- Link family to student and verify parent visibility.
- Validate timetable conflict prevention on create/update.
- Record attendance inside valid window and verify blocked out-of-window actions.

## Finance and Payroll
- Create payment and verify ledger/report visibility by allowed roles.
- Verify salary/tax calculation outputs for teacher and manager payroll.
- Confirm finance and expense reports render with correct branch scope.
- Open `/payments` → **پرداخت معاش کارمند** → select teacher/manager and Hijri month.
- Confirm finance panel shows: fixed salary, commission (if any), gross, tax deduction, net payable.
- Submit payment and verify list shows gross, tax, and net columns.
- Confirm `SalaryRecord` for that month moves toward `paid` status.

## Messaging and Audit
- Send message, open inbox, reply, and verify unread counters.
- Validate notifications visibility by role and branch.
- Verify audit log entries for auth, permission denied, and security events.
- Open security events page as `super_admin` / `owner` and confirm recent auth failures appear.

## AI Results Intelligence
- Create a result and confirm official save succeeds even if AI generation is delayed.
- Open Results page → **AI Insights** on a row and verify insight panel loads.
- Open Exams page → **Class Analytics** and verify pass/fail metrics.
- Student dashboard: verify learning insight card (`GET /api/ai-results/me`).
- Parent dashboard: verify child progress insight card.
- Confirm student cannot call `POST /api/ai-results/generate` (403).
- Confirm teacher can generate insight for assigned exam/result only.

## Global Search
- Run search as admin/teacher and verify students, classes, and exams appear.
- Confirm unauthorized roles cannot open `/global-search`.

## Offline and UX
- Validate PWA offline fallback pages and cached views.
- Verify light/dark mode consistency on dashboard and key tables.
- Verify Dari and Pashto RTL layout in dashboard, forms, and tables.

## Release Gates
- Backend: lint, build, test, validate-api all green.
- Frontend: typecheck, test, build, validate-permissions, validate-translations, test:offline all green.
