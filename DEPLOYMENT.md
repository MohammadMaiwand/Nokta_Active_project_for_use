# Deployment Notes

## Local Docker Staging
- Build and run:
  - `docker compose up --build`
- Services:
  - MongoDB: `localhost:27017`
  - Backend: `localhost:8081`
  - Frontend: `localhost:4173`

## Required Secrets
- `JWT_SECRET`, `REFRESH_SECRET`, `CSRF_SECRET` must be strong (32+ chars).
- Do not commit production secrets into repository.
- Configure optional providers only through environment variables.

## Safe Rollout Strategy
- Deploy backend first, verify `/health` and `/health/ready`.
- Run smoke checks for login, permissions, payments, and messages.
- Deploy frontend after backend checks pass.
- Keep rollback package/image for previous stable version.

## Post-Deploy Validation
- Verify protected endpoint: `/health/internal` as authorized admin/super_admin.
- Check security events feed and audit stream for unusual access denials.
- Validate background jobs and notification flows.
