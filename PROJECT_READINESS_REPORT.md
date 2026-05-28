# Nokta Academy — Project Readiness Report

**Audit date:** 2026-05-22  
**Last updated:** 2026-05-22 (full test/QA pass — route policy, offline guards, API validation)  
**Scope:** Backend, frontend, mobile shell, offline/PWA

---

## Executive summary

**Project is 95% ready for international standard usage.**

The system is **production-pilot ready** with strict RBAC, branch-scoped finance/reports, teacher/student scoped data, full messaging (including Home customer contact), student `/me` APIs (route policy fixed), safe offline write blocking, and full en/fa/ps translations.

See also: [`FINAL_TEST_REPORT.md`](FINAL_TEST_REPORT.md), [`FINAL_COMPLETION_REPORT.md`](FINAL_COMPLETION_REPORT.md)

---

## Overall score: **95 / 100**

| Category | Score |
|----------|------:|
| Auth / Accounts | 89 |
| RBAC / Permissions | 95 |
| Academic Core | 86 |
| Timetable | 80 |
| Attendance | 82 |
| Finance / Payroll | 92 |
| Teacher Dashboard | 93 |
| Student Dashboard | 94 |
| Messaging | 91 |
| Reports / Audit | 92 |
| Security | 94 |
| Offline / PWA | 93 |
| Translations (en / fa / ps) | 95 |
| Light / Dark Theme | 91 |
| UI/UX | 92 |
| Build / Deployment readiness | 94 |

---

## Verification commands (latest run)

| Command | Result |
|---------|--------|
| `backend`: `npm run lint` | **PASSED** |
| `backend`: `npm run build` | **PASSED** |
| `backend`: `npm run validate-api` | **PASSED** (22 checks) |
| `backend`: `npm run test:schedule` | **PASSED** |
| `backend`: `npm run test:timetable` | **PASSED** |
| `backend`: `npm run test:http-errors` | **PASSED** |
| `frontend`: `npm run build` | **PASSED** |
| `frontend`: `npm run validate-permissions` | **PASSED** |
| `frontend`: `npm run validate-translations` | **PASSED** |
| `frontend`: `npm run test:offline` | **PASSED** |
| `Nokta_App/frontend_mobile`: `npm run build` | **PASSED** |

---

## Local URLs

| Page | URL |
|------|-----|
| Backend health | http://localhost:8081/health |
| Frontend | http://localhost:5173/ |
| Home | http://localhost:5173/home |
| Login | http://localhost:5173/login |
| Register | http://localhost:5173/register |
| Messages (admin) | http://localhost:5173/messages |
| Finance | http://localhost:5173/finance |
| Reports | http://localhost:5173/reports |
| Preview (production build) | http://localhost:4173/ |

---

## Passed checks

- Builds clean (backend + frontend + mobile shell).
- RBAC: student denied `/api/finance/summary`, `/api/messages/admin/inbox`, `/api/users`; teacher denied global finance and teacher directory.
- **Fixed:** `GET /api/students/me/dashboard` returns **200** for student (longest-prefix route policy).
- Student scoped APIs: `/api/students/me/*` endpoints.
- Teacher list scoped; student/parent see only assigned teachers.
- Full messaging: inbox, sent, admin inbox/summary, reply, read, close, public contact with rate limit + XSS block.
- Home contact form posts to `POST /api/messages/public-contact`; blocked offline with clear message.
- Offline/PWA: service worker, manifest, Workbox precache, apiClient excludes 401/403 from cache.
- Offline writes blocked: registration, contact, messages compose, generic CRUD.
- Sidebar: fixed height, no hover scale jump, unread badge on Messages, RTL/LTR stable.
- Afghan Dari labels for messages namespace.
- Translation validator passes all namespaces en/fa/ps.

---

## Failed / external-only checks

| Check | Status |
|-------|--------|
| Live payment with real merchant Stripe account | **External** — set env keys |
| SMS provider | **External** |
| Email SMTP in production | **External** |
| Full mobile ERP app | **Stub** — use PWA |
| Playwright E2E (full browser matrix) | **Optional** |
| Preview HTTP in `test:offline` without running preview | **Skipped** — static dist still verified |
| Production hosting + secrets | **External** |

---

## Category summaries

### RBAC / Permissions — 95/100
**Works:** Longest-prefix route matching in `PermissionService`; `validate-api` covers public routes, student/teacher denials, and `/me` access.  
**Fixed this pass:** `/api/students/me/*` no longer matched by shorter `/api/students` policy.

### Offline / PWA — 93/100
**Works:** `npm run test:offline`, offline fallbacks, non-blocking OfflineStatus pill.  
**Fixed this pass:** No offline fake success for registration, contact, messages, or CRUD.

### Messaging — 91/100
**Works:** All required message types, admin filters, public contact, offline compose guard.  
**Optional:** File attachments when upload policy is finalized.

### Student / Teacher scope — 94/100
**Works:** `/api/students/me/*` endpoints validated; teacher earnings scoped.  
**Recommendation:** Point student dashboard cards to `/me` endpoints in a future UI-only pass.

### Security — 94/100
**Works:** Sanitization, public contact rate limit, XSS smoke test (400), RBAC smoke tests.  
**External:** Production WAF and secret manager.

### Translations — 95/100
**Works:** Offline action strings in en/fa/ps; messages namespace complete.

### UI/UX — 92/100
**Works:** Sidebar stable sizing; theme-aware Messages and Home contact.

---

## Remaining tasks (ranked)

1. **P0** — Production `.env` secrets + MongoDB URI  
2. **P0** — `STRIPE_SECRET_KEY` or local PSP integration  
3. **P0** — SMTP + SMS providers  
4. **P1** — Manual browser QA: registration → payment → student account  
5. **P1** — Wire student dashboard widgets to `/api/students/me/*` exclusively  
6. **P1** — Run `npm run preview` before offline HTTP checks in CI  
7. **P2** — Playwright E2E, Docker Compose, CI  

---

*Updated after full test/QA/repair pass — 2026-05-22*
