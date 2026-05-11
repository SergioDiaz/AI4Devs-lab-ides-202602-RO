# Ticket BE-002 - Add Candidate API, File Upload, and Candidate List Query

## Objective

Build backend capabilities to:
1) create candidates with validated data and resume upload, and
2) query added candidates as a list for recruiter screens.

## Acceptance Criteria Mapping

- API endpoint to create candidate from recruiter flow.
- API endpoint to query added candidates as a list.
- Validation for required fields and valid email format.
- Resume upload support for PDF and DOCX only.
- Clear confirmation response on success.
- Reliable error handling for server/network/storage failures.

## Plan Prompt (Use First)

```text
You are a senior backend engineer in a TypeScript Express + Prisma ATS project.

Task: Produce an implementation plan only (no code yet) for Ticket BE-002 "Add Candidate API, File Upload, and Candidate List Query".

Known requirements:
- Candidate fields: firstName, lastName, email, phone, address, education, workExperience.
- Resume file upload required (PDF or DOCX).
- Must validate payload and return actionable errors.
- Must persist candidate data via Prisma/PostgreSQL.
- Must include robust exception handling and safe responses.
- Must provide a query endpoint to list added candidates (pagination-ready).

Expected API behavior:
- Success response with confirmation message.
- Validation failures with clear field-level errors.
- Server failures with generic but useful user-safe message.
- Candidate list response includes stable shape and metadata useful for UI rendering.

Deliverables:
1) Endpoint contract proposal for:
   - POST create candidate
   - GET list candidates
   Include route, method, query params/body, and response schemas.
2) Validation strategy (runtime validation + normalization).
3) File handling strategy (storage location, naming, mime/type checks, size checks).
4) Candidate list strategy (pagination, filtering/search fields, default sort).
5) Error handling strategy (error classes/middleware mapping to status codes).
6) Testing strategy (unit + integration with positive and negative flows).
7) Security considerations (input sanitization, upload hardening, privacy-safe logging).

Output format:
- Assumptions
- Step-by-step plan
- Risks and mitigations
- Open questions

Do not generate implementation code in this response.
```

## Spec Prompt (Use After Plan Review)

```text
Create a detailed technical specification for Ticket BE-002, based on the approved plan.
Do not write implementation code.

Include:
1) Final API contract for POST and GET:
   - Endpoint paths and methods
   - Request format and required headers
   - Query parameters for list retrieval
   - Field validation rules
   - Success payload shapes
   - Error payload shape by status code
2) File upload specification:
   - Allowed mime types/extensions
   - Maximum file size
   - Storage path strategy and filename convention
   - Rejection behavior for invalid files
3) List query specification:
   - Default ordering
   - Search/filter behavior
   - Pagination metadata (`page`, `pageSize`, `total`, `totalPages`)
4) Service-layer design:
   - Controller/service/repository responsibilities
   - Prisma interaction boundaries
5) Error and exception design:
   - Validation errors, conflict errors, storage failures, unexpected errors
6) Testing specification:
   - Endpoint integration tests
   - Validation and upload edge cases
   - Candidate list retrieval and query edge cases
7) Observability notes:
   - What to log and what never to log

Make it explicit enough to implement directly with minimal ambiguity.
```

## Execution Prompt (Use After Spec Approval)

```text
Implement Ticket BE-002 according to the approved specification.

Project details:
- Stack: TypeScript, Express, Prisma
- Repo area: backend/
- Existing entrypoint: backend/src/index.ts

Required work:
1) Implement candidate creation endpoint and route wiring.
2) Implement candidate list endpoint (`GET`) with query params for list retrieval.
3) Add request validation for all required candidate fields and email format.
4) Add resume upload handling (PDF/DOCX only, with safe constraints).
5) Persist candidate and resume metadata through Prisma.
6) Return success confirmation and structured errors.
7) Return list response with stable metadata for frontend consumption.
8) Add/adjust tests for:
   - Successful candidate creation
   - Successful candidate list query
   - Search/filter/pagination list behavior
   - Missing/invalid fields
   - Invalid resume type
   - Simulated internal failure

Quality constraints:
- Keep code modular and testable.
- Use centralized error handling.
- Do not add unrelated refactors.

At completion, report:
- Changed files
- New dependencies (if any)
- Commands run
- Test results
- Notes for frontend integration (POST and GET request/response examples)
```
