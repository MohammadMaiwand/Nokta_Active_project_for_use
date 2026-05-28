## Health and Monitoring Endpoints

- Public health endpoint: `/health` (safe summary only; no secrets).
- Public readiness endpoint: `/health/ready` (database/env/provider readiness, uptime, version, memory summary).
- Protected diagnostics endpoint: `/health/internal` (requires `super_admin`, `owner`, or `admin` via existing auth/authorization middleware).

Notes:
- Keep external uptime checks pointed to `/health` or `/health/ready`.
- Use `/health/internal` only for authenticated operators and internal troubleshooting.
- Do not expose diagnostics endpoint publicly without auth.

## Backup and Disaster Recovery

- Backup creation scripts:
  - `scripts/backup-mongodb.mjs`
  - `backend/src/scripts/backup_database_json.ts`
- Backup validation script (non-destructive):
  - `scripts/restore-check.mjs`
- Recommended policy:
  - schedule daily backups
  - keep offsite encrypted copies
  - test restore process regularly in staging
  - define retention windows (for example 7 daily, 4 weekly, 6 monthly)

## Performance and Capacity Checklist

- Review MongoDB indexes before adding new high-traffic queries.
- Keep frontend code-splitting warnings under review (large chunk warnings).
- Run periodic Lighthouse checks for dashboard and public pages.

## AI Results Intelligence Readiness

- AI insights are optional and non-blocking for result creation.
- Rule-based fallback is always available.
- External provider integration is disabled by default.
- Validate these routes in staging:
  - `/api/ai-results/student/:studentId`
  - `/api/ai-results/result/:resultId`
  - `/api/ai-results/exam/:examId`
  - `/api/ai-results/class/:classId`
  - `/api/ai-results/generate/:resultId`
  - `/api/ai-results/generate-exam/:examId`

# Nokta Academy — Production Readiness

This document tracks global-standard readiness for the Nokta Academy management system.

## Status overview

| Area | Status | Notes |
|------|--------|-------|
| Security (JWT, CSRF, Helmet, rate limits) | Done | See `SECURITY.md` |
| RBAC & route guards | Done | `validate-permissions`, backend middleware |
| i18n (en / fa / ps) + RTL | Done | `npm run validate-translations` |
| PWA + offline read cache | Done | Service worker, no write offline |
| CI pipeline | Done | `.github/workflows/ci.yml` |
| Unit tests (backend) | Done | `npm run test` in `backend/` |
| Unit tests (frontend) | Done | Vitest in `frontend/` |
| E2E smoke | Done | Playwright `frontend/e2e/` |
| API documentation | Done | `/openapi.json`, `/api-docs` |
| Health & readiness | Done | `/health`, `/health/ready` |
| Error boundary (frontend) | Done | `AppErrorBoundary` |
| Accessibility baseline | Done | Focus rings, reduced motion |
| Legal pages | Done | `/privacy`, `/terms` |
| DB backup script | Done | `scripts/backup-mongodb.mjs` |
| Performance (code splitting) | Done | Vite `manualChunks` |

## Pre-production checklist

1. Set strong secrets in production `.env` (`JWT_SECRET`, `REFRESH_SECRET`, `CSRF_SECRET` — min 32 chars).
2. Run `NODE_ENV=production` and verify `/health/ready` returns `database: up`.
3. Enable HTTPS (reverse proxy) and restrict `CORS` origins in `backend/src/constants/allowedOrigins.ts`.
4. Schedule daily MongoDB backups: `node scripts/backup-mongodb.mjs`.
5. Run full CI locally:
   - `cd backend && npm run test && npm run build`
   - `cd frontend && npm run test && npm run build && npm run test:e2e`
6. Smoke-test each role: Super Admin, Admin, Teacher, Student, Parent.
7. Optional: set `VITE_SENTRY_DSN` for client error reporting.

## Commands

```bash
# Backend
cd backend && npm ci && npm run test && npm run build

# Frontend
cd frontend && npm ci && npm run test && npm run validate-translations && npm run build

# E2E (after build)
cd frontend && npm run test:e2e

# Backup (requires mongodump on PATH)
node scripts/backup-mongodb.mjs
```

## What “100%” means in practice

No school system is literally bug-free without ongoing QA. This repo targets **production-grade foundations**: automated checks on every change, documented security, monitoring hooks, and stable performance patterns. Continue role-based QA and user acceptance testing before go-live.
