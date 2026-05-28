## Security Event Coverage

- Authentication failures and lockouts are logged as audit events.
- Permission denials on protected routes are logged for investigation.
- Security events endpoint: `/api/audit/security-events` (restricted to `super_admin` and `owner`).

## Secrets and Providers

- Keep all provider credentials in environment variables.
- Email/SMS notification channels are intentionally disabled when credentials are missing.
- Never hardcode production credentials in scripts, seed files, or source code.

## AI Results Privacy Controls

- AI exam insights are advisory only and never replace official result records.
- External AI provider calls remain disabled unless `AI_PROVIDER_ENABLED=true`.
- Sensitive data must not be sent to external providers unless `AI_ALLOW_SENSITIVE_EXTERNAL=true`.
- RBAC and scope restrictions are enforced on all `/api/ai-results/*` routes.

# Security Guide — Nokta Academy

## Authentication

- Passwords hashed with **bcrypt** (`BCRYPT_ROUNDS`, default 12).
- Access tokens (JWT) short-lived; refresh tokens stored server-side.
- **POST /api/auth/logout-all** revokes all sessions for the current user.

## Request protection

- **Helmet** security headers on all responses.
- **CSRF** header required on mutating API calls (`x-csrf-token` must match `CSRF_SECRET`).
- **Rate limiting** on read/write/auth routes.
- **Input sanitization** middleware on incoming bodies.
- **RBAC** enforced per route via `routePermissionMiddleware`.

## Demo login (frontend)

- Role shortcuts with prefilled passwords are **disabled in production builds**.
- Enable only for local/staging with `VITE_ENABLE_DEMO_LOGIN=true` in `frontend/.env`.
- Never enable demo login on a public production domain.

## Production secrets

Never commit real `.env` files. In production, set:

| Variable | Requirement |
|----------|-------------|
| `JWT_SECRET` | ≥ 32 random characters |
| `REFRESH_SECRET` | ≥ 32 random characters |
| `CSRF_SECRET` | ≥ 32 random characters |
| `MONGO_URI` | Authenticated MongoDB user with least privilege |

`backend/src/config/env.ts` throws on startup if production uses default development secrets.

## CORS

Only origins listed in `backend/src/constants/allowedOrigins.ts` may call the API with credentials.

## Audit

Sensitive mutations are logged via `auditMiddleware` to the audit collection. Review `/api/audit` (authorized roles only).

## Reporting issues

Report security concerns to your system administrator. Do not post credentials or live database dumps in public channels.
