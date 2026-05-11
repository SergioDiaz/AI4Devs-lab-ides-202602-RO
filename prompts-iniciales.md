# Initial Prompt Pack - Add Candidate to ATS

This document consolidates the initial prompt set requested for the user story:

> As a recruiter, I want to add candidates to the ATS so I can manage their data and hiring process efficiently.

All prompts are written in English and are meant to be reviewed before code execution.

## Scope Split Into 3 Technical Tickets

1. `DB-001` Candidate data model and PostgreSQL migration
2. `BE-002` Backend API for candidate creation, resume upload, and candidate list query
3. `FE-003` Frontend recruiter flow with candidate form and added-candidates list

## Prompt Files by Project

- Backend (database): `backend/prompts/TICKET-DB-001-candidate-data-model.md`
- Backend (API): `backend/prompts/TICKET-BE-002-add-candidate-api.md`
- Frontend (UI): `frontend/prompts/TICKET-FE-003-add-candidate-ui.md`

## Recommended Execution Order

1. Run `DB-001` prompts first to define schema and migration.
2. Run `BE-002` prompts second to expose API contracts.
3. Run `FE-003` prompts third to consume finalized backend contract.

## Review Checklist Before Executing Any Prompt

- Confirm required candidate fields are complete:
  - `firstName`, `lastName`, `email`, `phone`, `address`, `education`, `workExperience`
- Confirm resume constraints:
  - Allowed file types: `PDF`, `DOCX`
  - Max file size agreed and documented
- Confirm API contract:
  - `POST /api/candidates` request/response/error payloads
  - `GET /api/candidates` list query params, response shape, and pagination metadata
- Confirm validation responsibilities:
  - Frontend validation plus backend validation (never frontend-only)
- Confirm list-query behavior:
  - Default sorting (for example newest first)
  - Search/filter fields supported
  - Pagination strategy (`page`, `pageSize`, total count)
- Confirm security/privacy:
  - Input validation, file restrictions, safe storage path, no sensitive data leaks
- Confirm accessibility:
  - Keyboard navigation, labels, error messages, and responsive behavior

## Definition of Done Across the 3 Tickets

- Recruiter sees a clear add-candidate entry point in dashboard/home view.
- Candidate form captures all required fields and enforces validation.
- Resume upload supports only PDF/DOCX and rejects invalid files safely.
- Candidate can be stored in PostgreSQL through Prisma migration-backed schema.
- Recruiter can query and view a list of added candidates from the UI.
- Success and failure states are clearly shown to the user.
- Unit/integration tests cover the critical path and error handling.
