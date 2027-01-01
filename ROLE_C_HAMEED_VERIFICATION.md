# Role C: Verification and Suppliers

**Owner:** Hameed
Read `PROJECT_CONTEXT.md` first. This file adds what is specific to your role.

## Mission
Make the data trustworthy. Auditors check supporting evidence and approve or reject consumption records;
suppliers submit environmental assessments; sustainability managers set reduction targets and track progress.

## You own (folders)
- `backend/src/modules/` → `evidence`, `verification`, `suppliers`, `assessments`, `targets`
- `frontend/src/features/` → `verification`, `suppliers`, `targets`, `audit-log`
- `backend/prisma/seed/verification.ts` (demo suppliers, assessments, sample evidence)

## Do not edit without asking
`schema.prisma` (ask Role A with the exact change), middleware, other roles' folders.

## Team duty: Git steward
You also keep the team's Git workflow healthy: check that every pull request follows the template, help
teammates fix merge conflicts, keep the issue board and labels tidy, and make sure nobody pushes to `main`.

## Priority order
Build in this order and stop adding scope if time runs short: (1) evidence upload, (2) auditor queue and
approval, (3) verification history, (4) supplier assessment, (5) targets, (6) audit log viewer.

## Deliverables

### Phase 0 (Days 1 to 3)
- [ ] Complete the starter task (clone, run, small change, pull request)
- [ ] Read the Branch example module and ask your assistant to explain it before you start
- [ ] With the lead: PR template, issue labels, branch protection and CODEOWNERS checked. During the starter task, help teammates with clone, branch and pull request.

### Phase 1 (Days 4 to 8, Dec 28 to Jan 1)
- [x] **Evidence upload:** attach files to a consumption record (allowed types and size limits validated, stored in the free-tier storage service, metadata in the database), list and delete
- [x] **Assessment template:** one fixed seeded questionnaire of 5 to 8 questions with a single total score (seed: `backend/prisma/seed/assessment-template.ts`, 6 questions)
- [ ] **Supplier management:** Organization Admin adds a supplier and sends an invite (use Role A's invite flow)

### Phase 2 (Days 9 to 13, Jan 2 to 6)
- [x] **Auditor queue:** list of `SUBMITTED` consumption records with their evidence; approve or reject with a required comment on rejection. Status becomes `VERIFIED` or `REJECTED`. Notify the person who entered the record.
- [x] **Verification history:** a timeline per record (who, when, decision, comment)
- [x] **Supplier assessment flow:** supplier completes and submits; Sustainability Manager reviews and sees the score; supplier rating shown on the supplier page
- [ ] **Environmental targets:** create a target (for example "reduce total emissions by 10% against the baseline year by a deadline"), progress calculated from Role B's `emissions/summary` using verified data, status shown as on track, at risk or off track. Keep it to one metric (total emissions)
- [x] **Audit log viewer** UI using Role A's `GET /audit-logs` (filters by user, action, date)

### Phase 3 to 4 (Days 14 to 20)
- [x] Bug fixes and tests for the approval workflow and the scoring rule
- [ ] Screenshots and description of your modules for the report

## API you provide (draft, prefix `/api/v1`)
`POST/GET/DELETE /consumption-records/:id/evidence`;
`GET /verifications/queue`, `POST /consumption-records/:id/verify` (`{ decision, comment }`),
`GET /consumption-records/:id/verifications`;
`/suppliers` (CRUD), `/assessment-templates` (read), `/assessments` (submit, review, list);
`/targets` (CRUD), `GET /targets/:id/progress`.

## You provide to others
- `VERIFIED` and `REJECTED` statuses that Role D's reports rely on
- Target progress for dashboards (Role D)

## You depend on
- Role A: auth, invites, `notify()`, `audit.log()`, `GET /audit-logs`
- Role B: submitted consumption records (**Day 8**) and `emissions/summary` (**Day 8**)
- Until Role B's endpoints exist, build against the seed data and mocked responses documented in `docs/CONTRACT.md`

## Acceptance criteria
- Only an Auditor can approve or reject; the person who entered a record can never verify it
- A rejection always has a comment; every decision is written to the audit log
- A supplier sees only their own assessment
- Target progress only counts `VERIFIED` records

## Paste this to your Claude to start
> I am Role C (Verification and Suppliers) on the EcoLedger project. Read PROJECT_CONTEXT.md and
> ROLE_C_HAMEED_VERIFICATION.md in this repo. First study the Branch example module and explain its structure to
> me. Then build in this order: evidence upload, the auditor queue and approval workflow, supplier
> assessments, then targets. Never change schema.prisma yourself; tell me exactly what change to request
> from Role A. Explain each piece in plain language so I can describe it in the viva.
