# AI Results Intelligence

## Purpose
AI Results Intelligence adds a supportive analytics layer on top of official exam results.
Official `Result` records remain the source of truth.

## Safety Guarantees
- AI insight generation is optional and additive.
- Result creation/update must not fail if AI analysis fails.
- Rule-based local analysis is always available.
- External AI provider usage is disabled unless explicitly enabled by environment.
- Student privacy and RBAC scope are enforced for all insight routes.

## New Data Models
- `AIResultInsight` (`backend/src/models/AIResultInsight.ts`)
- `AIClassExamInsight` (`backend/src/models/AIClassExamInsight.ts`)

## New Backend APIs
- `GET /api/ai-results/student/:studentId`
- `GET /api/ai-results/result/:resultId`
- `GET /api/ai-results/exam/:examId`
- `GET /api/ai-results/class/:classId`
- `GET /api/ai-results/me` (returns `{ insight, totalInsights, highRiskCount }`)
- `POST /api/ai-results/generate/:resultId`
- `POST /api/ai-results/generate-exam/:examId`

## Generation Flow
- Result is saved first.
- AI insight generation runs best-effort.
- On failure, the error is logged and the official result response remains successful.
- Upsert logic prevents duplicate insight records.

## Privacy and RBAC
- `super_admin/admin/owner`: broad scoped access
- `branch_manager`: branch-scoped
- `teacher`: teacher-scoped student/exam access
- `student`: own insights only
- `parent/family`: linked students only

## Environment Flags
- `AI_PROVIDER_ENABLED`
- `AI_PROVIDER_API_KEY`
- `AI_ALLOW_SENSITIVE_EXTERNAL`

Default behavior keeps analysis local and rule-based.

## Exam Difficulty Analysis
Question-level difficulty analysis is not enabled unless trusted question-level performance data exists.
Current implementation keeps a safe foundation via class/exam distribution insights.
