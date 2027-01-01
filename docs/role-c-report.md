# Role C Report — Verification and Suppliers

**Owner:** Hameed (Role C)
**Scope:** `backend/src/modules/` (evidence, verification, suppliers, assessments, targets) and `frontend/src/features/` (verification, suppliers, targets, audit-log).

This report describes each Role C deliverable, its API surface, key rules, and how it was validated.

---

## 1. Evidence upload

- **Module:** `backend/src/modules/evidence/`
- **API:** `POST /consumption-records/:id/evidence` (upload), `GET /consumption-records/:id/evidence` (list), `DELETE /consumption-records/:id/evidence/:fileId` (delete)
- **Rules:** allowed MIME types and size limits enforced; files stored in the free-tier storage service; metadata persisted with tenant scoping from the verified token.
- **Tests:** 8 (mocked prisma/storage).

## 2. Auditor queue and approval workflow

- **Module:** `backend/src/modules/verification/`
- **API:**
  - `GET /verification/queue` — SUBMITTED records with evidence (auditors, org admins, sustainability managers)
  - `POST /verification/:consumptionRecordId` — approve/reject (`{ decision, comment }`; comment required on rejection)
  - `GET /verification/:consumptionRecordId/history` — timeline (who, when, decision, comment)
- **Rules:** only an Auditor can approve/reject; the person who entered a record can never verify it; only SUBMITTED records can transition; every decision is written to the audit log and notifies the record owner.
- **Tests:** 14 (queue, role restrictions, self-verification block, status transition guard, rejection comment rule, approve/reject happy paths, audit log, notifications, history, 404/400 paths).

## 3. Supplier management

- **Module:** `backend/src/modules/suppliers/`
- **API:** `GET /suppliers`, `POST /suppliers`, `PATCH /suppliers/:id`, `DELETE /suppliers/:id`
- **Rules:** tenant scoped by the verified token; only Org Admin / Platform Admin manage; `contactUserId`, when provided, must reference a user in the same organization; creating a supplier also sends an invite for its contact email via Role A's invite flow (no duplicate invite for the same email).
- **Tests:** 13.

## 4. Supplier assessment flow

- **Modules:** `backend/src/modules/assessment-templates/`, `backend/src/modules/assessments/`
- **API:**
  - `GET /assessment-templates/active` — active templates
  - `GET /assessments` (supplier sees own; others see the organization's)
  - `POST /assessments` (supplier; creates a DRAFT with complete answers)
  - `PATCH /assessments/:id` (supplier, DRAFT only)
  - `POST /assessments/:id/submit` (supplier, own DRAFT; computes and stores the score)
  - `POST /assessments/:id/review` (Sustainability Manager / Org Admin / Platform Admin; SUBMITTED → REVIEWED)
- **Scoring rule:** each question is scored 0–1; the best option is the last one in the template's options; the total score is the number of questions where the supplier selected the best option (0..N).
- **Rules:** answers must cover every template question with valid option indices; submitting notifies the supplier (`ASSESSMENT_SUBMITTED`); every assessment mutation is written to the audit log.
- **Tests:** 13 (assessments API) + 4 (scoring rule calculator) + 2 (active template endpoint).

## 5. Environmental targets

- **Module:** `backend/src/modules/targets/`
- **API:** `GET/POST/PATCH/DELETE /targets`, `GET /targets/:id/progress`
- **Rules:** progress is computed from Role B's emissions summary using `VERIFIED` records only; target status is `ON_TRACK` (current ≤ target value), `AT_RISK` (between target value and baseline), or `OFF_TRACK` (current ≥ baseline); progress is clamped to 0–1.
- **Tests:** 10.

## 6. Audit log viewer (frontend)

- **Feature:** `frontend/src/features/audit-log/audit-log-viewer.tsx`
- **Uses:** `GET /audit-logs` with filters by user (`userId`), action, and date range (`from`/`to`).
- **Page:** `/dashboard/audit`.

## Validation summary

- Backend: lint ✓, typecheck ✓, full test suite green (177 tests across 22 files at the time of writing).
- Frontend: typecheck ✓, lint ✓.

## Phase 3/4 items

- **Bug fixes and tests for the approval workflow and the scoring rule** — completed: added edge-case tests for the verification workflow (404 on verify, invalid id param, empty history) and a unit test file for the assessment scoring rule.

## Remaining

- "Screenshots and description of your modules for the report" — the description is in this document; screenshots require a running environment with seeded data.
