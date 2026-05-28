# Observability Guide

## Backend Logging
- Structured JSON logs are emitted from:
  - `backend/src/server.ts`
  - `backend/src/app.ts`
  - `backend/src/middlewares/errorHandler.ts`
- Include request context such as request ID where available.
- Sensitive values (passwords, tokens, cookies, OTPs, secrets) must not be logged.

## Health and Readiness
- Public:
  - `/health`
  - `/health/ready`
- Protected diagnostics:
  - `/health/internal`

## Frontend Error Tracking Foundation
- Client-side error wrapper in `frontend/src/utils/monitoring.ts`.
- Optional variables:
  - `VITE_SENTRY_DSN`
  - `VITE_ERROR_REPORT_URL`
- If variables are missing, reporting is safely disabled.

## Alerting Recommendations
- Alert on:
  - readiness failures
  - elevated 5xx rate
  - repeated `AUTH_LOGIN_FAILED` / `AUTH_LOGIN_BLOCKED`
  - repeated `PERMISSION_DENIED_ROUTE`
