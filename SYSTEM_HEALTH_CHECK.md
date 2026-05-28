# System Health Check (0–100)

Date: 2026-05-28

## Automated verification

| Area | Command | Result |
|------|---------|--------|
| Backend lint/build/test | `npm run lint`, `build`, `test` | PASS |
| Frontend typecheck/test/build | `npm run typecheck`, `test`, `build` | PASS |
| Menu permissions | `npm run validate-permissions` | PASS |
| Translations | `npm run validate-translations` | PASS (fa extra-key warnings only) |
| AI results unit tests | `test:ai-results`, `test:ai-results-access` | PASS |

## Functional modules (manual smoke recommended)

| Module | Status | Notes |
|--------|--------|-------|
| Auth / RBAC | OK | Demo login disabled in production builds |
| Students / Classes / Exams / Results | OK | AI insights on results |
| Attendance / Timetable | OK | Unit tests for schedule validation |
| **Payments** | **Fixed** | Dedicated `PaymentsPage` with employee tax panel |
| Payroll / Maliyeh | OK | `/api/employee-tax` + salary calculation service |
| Finance / Expenses | OK | Separate from payroll payment flow |
| Messages / Notifications | OK | |
| Global search | OK | |
| Health / CI | OK | `scripts/verify-release.ps1`, GitHub Actions |

## Payments / salary fix (this release)

When **teacher** or **manager** is selected on `/payments`:

1. `GET /api/employee-tax` calculates gross from **SalarySetting** (fixed / percentage / both).
2. UI shows: fixed amount, commission, **gross**, **tax as deduction**, **net payable**.
3. `POST /api/payments` uses **grossSalary** for tax math and pays **net**; updates `SalaryRecord` for selected Hijri month.

## Before production

1. Set strong secrets in `.env`.
2. `VITE_ENABLE_DEMO_LOGIN=false`.
3. Run `powershell -File scripts/verify-release.ps1`.
4. Complete `STAGING_QA_CHECKLIST.md` including Payments section.
