# AI Results Baseline

Date: 2026-05-28

## Existing Module Structure
- Backend AI assistant: `backend/src/modules/ai-assistant`
- Backend exams: `backend/src/modules/exams`
- Backend results: `backend/src/modules/results`
- Backend students: `backend/src/modules/students`
- Backend reports: `backend/src/modules/reports`
- Frontend AI: `frontend/src/features/ai`
- Frontend reports: `frontend/src/features/reports`
- Frontend results/exams UI: `frontend/src/features/resources/pages/CrudPage.tsx` via `frontend/src/features/resources/config/modules.ts`

## Core Models Found
- `backend/src/models/Result.ts`
- `backend/src/models/Exam.ts`
- `backend/src/models/Student.ts`
- `backend/src/models/Class.ts`
- `backend/src/models/Subject.ts`
- `backend/src/models/Attendance.ts`

## Baseline Commands

Backend:
- `npm run lint` -> PASS
- `npm run build` -> PASS
- `npm run test` -> PASS
- `npm run validate-api` -> PASS

Frontend:
- `npm run typecheck` -> PASS
- `npm run test` -> PASS
- `npm run build` -> PASS
- `npm run validate-permissions` -> PASS
- `npm run validate-translations` -> PASS (non-blocking extra-key warnings)

Baseline status: PASS.
