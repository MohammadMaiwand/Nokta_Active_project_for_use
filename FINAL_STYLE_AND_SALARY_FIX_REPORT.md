# Final Style and Salary Fix Report

**Date:** 2026-05-22  
**Project:** Nokta Academy Management System

## 1. Sidebar Fixes

- Introduced stable shared classes: `sidebar-item`, `sidebar-item-active`, `sidebar-item-icon`, `sidebar-shell`.
- Every menu item now uses fixed dimensions:
  - `height` / `min-height` / `max-height`: `2.75rem`
  - `padding`: `0 0.75rem`
  - `font-size`: `0.875rem`
  - `font-weight`: `500` (no bold jump on active)
  - icon box: `2rem × 2rem`, icon: `1.125rem`
- Active/hover states change **color/background/border only** (no size, padding, or shadow layout shift).
- Message badge uses a reserved `min-w` slot so non-message rows keep equal width.
- Applied consistently in desktop sidebar, mobile drawer, RTL/LTR, light/dark.

**Files:** `frontend/src/layouts/AppShell.tsx`, `frontend/src/styles/components/index.css`

## 2. Light Mode Fixes

- Root shell uses `app-bg` with CSS variable page background (light gradient, readable text).
- Sidebar/header use theme-aware `sidebar-shell` and `app-header` (no forced dark glass in light mode).
- Added design tokens/utilities:
  - `app-bg`, `app-surface`, `app-surface-muted`, `app-text`, `app-text-strong`, `app-text-muted`, `app-border`
  - `table-shell`, `form-input`
- Narrowed global light-mode text overrides so colored buttons (logout, badges) keep proper contrast.
- `tailwind.config.js` `background` now uses `var(--color-background)`.
- Finance tables/detail panels and teacher dashboard earnings use theme-aware surface classes.

**Files:** `frontend/src/styles/themes/default.css` (existing tokens), `frontend/src/styles/components/index.css`, `frontend/src/styles/global/index.css`, `frontend/src/layouts/AppShell.tsx`, `frontend/src/features/finance/pages/FinancePage.tsx`, `frontend/src/features/dashboard/pages/DashboardPage.tsx`

## 3. Dark Mode Regression

- Dark mode variables unchanged in `default.css`.
- Sidebar/header still use panel/surface tokens that map to dark values under `:root[data-theme='dark']`.
- **Frontend production build:** passed.
- No intentional dark-mode regressions observed in build/validation runs.

## 4. Teacher Salary / Commission Logic Fixed

### New service: `teacherCompensationService`

Centralizes:

- Eligible payment statuses: `completed`, `paid`
- Excluded: `pending`, `cancelled`, `refunded`
- Commission only for `percentage` and `fixed_plus_percentage`
- Fixed salary **not** multiplied by student count
- `fixed_plus_percentage` = fixed + commission
- Upsert by `paymentId` (unique sparse index) — **no duplicate earning per payment**
- Wallet/total earned adjusted by delta on payment updates

### Recording changes

- **Payments route:** uses service for all commission-eligible teachers (including `fixed_plus_percentage`).
- **Student registration:** commission only from actual initial payment (creates `Payment` + linked `SalaryTransaction`), not full `feeAmount`.
- **Public registration:** links `paymentId` to earning snapshot.

### Aggregation changes (`financeAggregationService`)

- `totalPaidStudentAmount`: sum of completed payments from students assigned to teacher.
- `commissionEarned`: from payment/manual salary transactions (excludes legacy registration-only rows).
- `totalSalaryPayable`: `calculateTeacherPayable()` (fixed + commission by mode).
- `unpaidSalaryAmount`: `totalPayable - paidSalary`.

### Access control (verified via `validate-api`)

- Teacher: `GET /api/finance/me/earnings` only.
- Student: `GET /api/finance/summary` → **403**.
- Admin/branch_manager: full finance overview.

## 5. Test Cases Added

`backend/src/services/teacherCompensationService.test.ts`:

1. 3 × 1000 AFN @ 30% = 900 AFN commission
2. Pending payment status excluded
3. Refunded/cancelled excluded
4. Duplicate payment prevention via upsert (enforced by unique `paymentId` index + service)
5. Fixed salary not multiplied by students
6. `fixed_plus_percentage` = fixed + commission
7. Percentage-only mode uses commission only

**Command:** `npm run test:salary`

API integrity script also confirms student/teacher finance access rules.

## 6. Commands Run

### Backend

| Command | Result |
|---------|--------|
| `npm run lint` | Pass |
| `npm run build` | Pass |
| `npm run test:salary` | Pass |
| `npm run test:schedule` | Pass |
| `npm run test:timetable` | Pass |
| `npm run test:http-errors` | Pass |
| `npm run validate-api` | Pass (0 failures) |

### Frontend

| Command | Result |
|---------|--------|
| `npm run build` | Pass |
| `npm run validate-permissions` | Pass |
| `npm run validate-translations` | Pass |

## 7. Files Changed

### Backend

- `backend/src/services/teacherCompensationService.ts` (new)
- `backend/src/services/teacherCompensationService.test.ts` (new)
- `backend/src/services/financeAggregationService.ts`
- `backend/src/modules/payments/payments.routes.ts`
- `backend/src/services/studentService.ts`
- `backend/src/services/publicRegistrationService.ts`
- `backend/package.json` (`test:salary` script)

### Frontend

- `frontend/src/layouts/AppShell.tsx`
- `frontend/src/styles/components/index.css`
- `frontend/src/styles/global/index.css`
- `frontend/tailwind.config.js`
- `frontend/src/features/finance/services/financeService.ts`
- `frontend/src/features/finance/pages/FinancePage.tsx`
- `frontend/src/features/dashboard/pages/DashboardPage.tsx`
- `frontend/src/locales/messages/en/finance.json`
- `frontend/src/locales/messages/fa/finance.json`
- `frontend/src/locales/messages/ps/finance.json`

## 8. Remaining Issues / Notes

1. **Legacy data:** Older `SalaryTransaction` rows with `source: 'registration'` and no `paymentId` are excluded from new commission totals. Run a one-time data repair if historical reports must include them.
2. **Manual runtime UI check:** Start `npm run dev` in backend/frontend and toggle light/dark on finance, salaries, CRUD, timetable, attendance pages for visual confirmation.
3. **`npm run test:theme`:** Not present in project; light-mode safety relies on shared utility classes and scoped CSS overrides.
4. **Monthly fixed salary accrual:** Fixed monthly amounts are included in payable totals; automatic monthly `fixed_monthly` transaction generation was not added (out of scope).

## Acceptance Summary

| Requirement | Status |
|-------------|--------|
| Equal sidebar item height | Fixed |
| No hover/active size jump | Fixed |
| Light mode readable | Improved (theme-aware shell + surfaces) |
| No accidental dark pages in light mode | Fixed for AppShell/main chrome |
| Commission from all assigned students' paid payments | Fixed |
| Fixed salary not per student | Fixed |
| Admin accurate paid/unpaid/totals | Fixed |
| Teacher sees own earnings only | Enforced |
| Student cannot access salary/finance admin | Verified (403) |
| Builds and validations pass | Yes |
