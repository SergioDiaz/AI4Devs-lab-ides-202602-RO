# Ticket DB-001 - Candidate Data Model and Migration

## Objective

Design and implement the database layer for adding candidates to the ATS using Prisma + PostgreSQL, including read/list query support.

## Acceptance Criteria Mapping

- Store all candidate profile fields.
- Support resume metadata persistence (file URL/path, original name, mime type, size).
- Enforce uniqueness and data integrity (especially email).
- Support efficient candidate list queries for recruiter screens (sorting/filtering/pagination ready).
- Provide migration scripts and rollback strategy.

## Plan Prompt (Use First)

```text
You are a senior backend/database engineer working on a TypeScript Express + Prisma + PostgreSQL project.

Task: Produce an implementation plan only (no code yet) for Ticket DB-001 "Candidate Data Model and Migration".

Current context:
- Backend uses Prisma with PostgreSQL.
- Existing schema has only a basic User model.
- New candidate feature requires fields:
  firstName, lastName, email, phone, address, education, workExperience.
- Resume upload is required and must support PDF/DOCX.
- We need secure and maintainable storage of candidate data and resume metadata.
- Recruiter UI must also display a list of added candidates.

Deliverables in your plan:
1) Proposed Prisma models and field types.
2) Required indexes/constraints (including uniqueness strategy for email).
3) Query pattern support for candidate list retrieval (default ordering and searchable fields).
4) Migration strategy and command sequence.
5) Data validation boundaries (DB-level constraints vs application-level validation).
6) Risks, edge cases, and rollback plan.
7) Testing strategy for schema and migration.

Output format:
- Assumptions
- Step-by-step plan
- Risks and mitigations
- Open questions

Do not write implementation code in this response.
```

## Spec Prompt (Use After Plan Review)

```text
Based on the approved plan for Ticket DB-001, write a detailed technical spec (still no implementation code).

Include:
1) Final Prisma model definitions (field-by-field rationale):
   - Candidate core profile
   - Resume metadata
   - Auditing fields (createdAt/updatedAt)
2) Validation and integrity rules:
   - Required vs optional fields
   - Unique constraints
   - Size/type constraints represented in DB metadata
3) Candidate list query-readiness:
   - Fields to support ordering/filtering/search
   - Index recommendations for list endpoint performance
4) Migration design:
   - Migration name
   - Forward migration changes
   - Rollback considerations
5) Data privacy/security decisions:
   - Sensitive field handling
   - Logging restrictions
6) Test specification:
   - Migration test cases
   - Constraint failure cases

Output as an implementation-ready spec that another engineer can execute.
Do not produce code yet.
```

## Execution Prompt (Use After Spec Approval)

```text
Implement Ticket DB-001 exactly as specified.

Project details:
- Stack: TypeScript, Express, Prisma, PostgreSQL
- Repo area: backend/
- Existing schema file: backend/prisma/schema.prisma

Required actions:
1) Update Prisma schema with Candidate-related data model(s).
2) Add all required constraints and timestamps.
3) Add indexes/fields needed for efficient candidate list queries.
4) Generate and include Prisma migration files.
5) Ensure prisma client generation works.
6) Add/adjust tests that verify migration and constraints at a practical level.

Quality constraints:
- Keep naming consistent and clear.
- Do not add unrelated refactors.
- Ensure schema supports backend validation and future autocomplete features for education/workExperience.

At the end, provide:
- Files changed
- Migration command(s) used
- Test command(s) used and results
- Any follow-up notes for API/frontend tickets
```
