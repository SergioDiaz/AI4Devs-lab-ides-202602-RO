# Ticket FE-003 - Recruiter UI Flow for Add Candidate and Added-Candidates List

## Objective

Implement a recruiter-facing frontend flow that includes:
1) candidate creation from dashboard/home, and
2) a query-driven list of added candidates.

The UX must include validation, resume upload, success/error feedback, and clear list states.

## Acceptance Criteria Mapping

- Clear and visible "Add Candidate" action from recruiter dashboard/main page.
- Form includes:
  - firstName, lastName, email, phone, address, education, workExperience
  - resume upload field (PDF or DOCX)
- Client-side validation for required fields and valid email format.
- Confirmation message shown after successful submission.
- Friendly error message shown when submission fails.
- Added candidates are displayed in a list view from backend query data.
- List handles loading, empty, success, and error states.
- Accessibility and responsive compatibility across modern devices/browsers.

## Plan Prompt (Use First)

```text
You are a senior frontend engineer working on a React + TypeScript ATS frontend.

Task: Produce an implementation plan only (no code yet) for Ticket FE-003 "Recruiter UI Flow for Add Candidate and Added-Candidates List".

Current context:
- Frontend currently has default starter app.
- Need to introduce recruiter dashboard entry point for adding candidates.
- Backend will expose:
  - candidate creation API (with resume upload)
  - candidate list query API

Requirements:
- Add visible CTA/button to open candidate creation flow.
- Build form with required fields and resume file input.
- Validate required fields and email format before submit.
- Submit as multipart/form-data to backend.
- Show success confirmation and clear error messaging.
- Query and render a list of added candidates from backend.
- Refresh list after successful candidate creation.
- Handle list loading/empty/error states in a user-friendly way.
- Ensure accessible labels, keyboard navigation, and responsive behavior.
- Keep design simple, intuitive, and low training overhead.

Deliverables:
1) Component/page architecture plan (form area + list area).
2) State management strategy for:
   - form
   - submit lifecycle
   - list query lifecycle
3) Validation strategy (client-side and server-error mapping).
4) API integration strategy for both create and list endpoints.
5) UX behavior for loading, empty, success, and error states.
6) Accessibility and responsiveness checklist.
7) Frontend testing strategy (unit/component/integration level).

Output format:
- Assumptions
- Step-by-step plan
- Risks and mitigations
- Open questions

Do not write code yet.
```

## Spec Prompt (Use After Plan Review)

```text
Create a detailed technical specification for Ticket FE-003 based on the approved plan.
Do not implement code in this step.

Include:
1) UI flow specification:
   - Dashboard entry point behavior
   - Form layout and field-level behavior
   - Candidate list layout and behavior
   - Success state and error state UX for both submit and list query
2) Validation specification:
   - Required fields
   - Email format validation rules
   - Resume type validation (PDF/DOCX) and file size behavior
3) API contract consumption:
   - POST request format (multipart/form-data)
   - GET list query params and defaults
   - Mapping frontend fields to backend API
   - Handling response statuses and error payloads
4) Accessibility spec:
   - Labels, aria usage, keyboard flow, focus management, error announcement
   - Accessible list semantics (table/list roles as appropriate)
5) Responsive behavior spec:
   - Mobile, tablet, desktop considerations
   - List readability in narrow viewports
6) Test specification:
   - Rendering tests (form + list)
   - Validation tests
   - Submit success/failure tests
   - List fetch success/empty/error tests
   - List refresh-after-create test

Provide enough detail for direct implementation with minimal interpretation.
```

## Execution Prompt (Use After Spec Approval)

```text
Implement Ticket FE-003 according to the approved specification.

Project details:
- Stack: React + TypeScript (Create React App)
- Repo area: frontend/
- Existing app entry: frontend/src/App.tsx

Required work:
1) Implement recruiter-visible "Add Candidate" entry point on main view.
2) Implement candidate form with all required fields and resume upload input.
3) Add client-side validation and inline error messaging.
4) Integrate API call to backend create endpoint using multipart/form-data.
5) Integrate API call to backend list endpoint and render added candidates.
6) Add list loading/empty/error states and refresh list after successful create.
7) Show loading, success confirmation, and failure states.
8) Ensure keyboard and screen-reader-friendly behavior for both form and list.
9) Add/adjust tests for rendering, validation, submission, and list query behavior.

Quality constraints:
- Keep UI intuitive and clean.
- Avoid unrelated styling refactors outside new flow.
- Keep code modular and test-friendly.
- Keep list rendering stable and predictable for future pagination/filter enhancements.

At completion, report:
- Files changed
- Test commands and outcomes
- Example request mapping used for backend integration (POST + GET list)
- Remaining gaps, if any
```
