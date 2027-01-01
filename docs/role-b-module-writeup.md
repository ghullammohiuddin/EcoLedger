# Role B (Bakhtawar) — Emissions Core module writeup

Owner: Bakhtawar (Role B). This writeup describes the modules owned by Role B: branches,
departments, consumption, emission factors and emissions (backend), plus the matching
frontend feature components.

Legend for roles (from `PROJECT_CONTEXT.md`):
- `PLATFORM_ADMIN` — global defaults only
- `ORG_ADMIN` — manage branches/departments, view + override emission factors, view consumption
- `SUSTAINABILITY_MANAGER` — view branches/departments, manage emission factors, create/edit/submit consumption
- `DEPT_MANAGER` — view branches/departments, create/edit/submit consumption **for their own department only**
- `AUDITOR` — view branches/departments, consumption and emission factors
- `SUPPLIER` — no access to these modules

All routes require authentication (JWT). `organizationId` always comes from the verified token,
never from the request body/query.

---

## 1. Branches — `backend/src/modules/branches/`, frontend `frontend/src/features/organization-structure/branches-list.tsx`

API (`/api/v1/branches`):

| Method | Path | Roles | Purpose |
| --- | --- | --- | --- |
| GET | `/` | view | List branches (search, `includeInactive`) |
| GET | `/:id` | view | Get one branch |
| POST | `/` | ORG_ADMIN | Create branch |
| PATCH | `/:id` | ORG_ADMIN | Update branch |
| DELETE | `/:id` | ORG_ADMIN | Deactivate branch (soft delete) |

Behavior: tenant-scoped; Zod validation on query/body/params; `audit.log()` on create, update and delete.

## 2. Departments — `backend/src/modules/departments/`, frontend `departments-list.tsx`

API (`/api/v1/departments`):

| Method | Path | Roles | Purpose |
| --- | --- | --- | --- |
| GET | `/` | view | List departments (branch filter) |
| GET | `/:id` | view | Get one department |
| POST | `/` | ORG_ADMIN | Create department (branch required) |
| PATCH | `/:id` | ORG_ADMIN | Update department |
| DELETE | `/:id` | ORG_ADMIN | Deactivate department (soft delete) |

Behavior: tenant-scoped; a department must belong to a branch in the same organization.

## 3. Consumption records — `backend/src/modules/consumption/`, frontend `consumption-list.tsx` + `consumption-form.tsx`

API (`/api/v1/consumption-records`):

| Method | Path | Roles | Purpose |
| --- | --- | --- | --- |
| GET | `/` | view | List with filters: `branchId`, `departmentId`, `resourceType`, `status`, `from`, `to` |
| GET | `/:id` | view | Get one record |
| POST | `/` | write (DEPT_MANAGER, SUSTAINABILITY_MANAGER, ORG_ADMIN) | Create a `DRAFT` record; computes and stores its `EmissionRecord` snapshot |
| PATCH | `/:id` | write | Edit only while `DRAFT` (a `REJECTED` record can be edited, which resets it to `DRAFT`) |
| POST | `/:id/submit` | write | Submit a `DRAFT` record (`DRAFT → SUBMITTED`) and notify active auditors |

Behavior:
- `DEPT_MANAGER` is scoped to their own department (branch/department come from the record, never from the client).
- A record may not overlap another record for the same organization + branch + department + resource type
  (new `periodStart <= existing.periodEnd` and `new.periodEnd >= existing.periodStart`). Adjacent periods
  are allowed. `REJECTED` records and the record being edited are ignored. Violations return
  `409 CONFLICT` (see `docs/DECISIONS.md` D-007).
- If no emission factor is active for the resource type, the request fails with `422`, code
  `FACTOR_NOT_FOUND` (see D-008).
- Saving/submitting creates or updates the `EmissionRecord` with an immutable `factorSnapshot`
  (emissions = quantity × factor, 4-decimal rounding).

Frontend: `ConsumptionForm` (create/edit modal) and `ConsumptionList` (filters, create/edit, submit button,
scope + factor source label).

## 4. Emission factors — `backend/src/modules/emission-factors/`, frontend `emission-factors-list.tsx`

API (`/api/v1/emission-factors`):

| Method | Path | Roles | Purpose |
| --- | --- | --- | --- |
| GET | `/` | view (PLATFORM_ADMIN, ORG_ADMIN, SUSTAINABILITY_MANAGER, DEPT_MANAGER, AUDITOR) | List (filters: `resourceType`, `scope`, `includeGlobal`) |
| GET | `/:id` | view | Get one factor |
| POST | `/` | manage (PLATFORM_ADMIN, ORG_ADMIN, SUSTAINABILITY_MANAGER) | Create (global default for PLATFORM_ADMIN, org override otherwise) |
| PATCH | `/:id` | manage | Update unit / kgCO2ePerUnit / scope / sourceLabel / validFrom |
| DELETE | `/:id` | manage | Delete (tenant-owned factors only) |

Behavior: tenant-scoped; global defaults have `organizationId = null`; org overrides take precedence
for a resource type. Sample defaults are labelled `"Sample (demo data)"`. The UI hides create/edit/delete
for roles that cannot manage, and for factors the caller does not own.

Frontend: `emission-factors-list.tsx` — search, resource-type/scope filters, "Include global defaults"
toggle, table (source label with a `Sample (demo data)` badge, origin: Global default / Organization
override), create/edit modal with client-side validation, delete (backend returns 204).

## 5. Emissions — `backend/src/modules/emissions/` (pure engine), frontend `emissions-calculator.tsx`

Pure engine (`emissions.calculator.ts`): `calculateEmissions(quantity, unit, factor)` converts the
quantity to the factor's canonical unit, computes `kgCO2e = convertedQuantity × kgCO2ePerUnit`
(4-decimal rounding), assigns the scope, and returns a frozen `factorSnapshot`.

API (`/api/v1/emissions`):

| Method | Path | Roles | Purpose |
| --- | --- | --- | --- |
| POST | `/calculate` | view | "What-if" preview, does not save |
| GET | `/summary` | view | Aggregates by `groupBy=scope\|branch\|department\|month`, with `from`, `to`, `verifiedOnly` (counts `VERIFIED` records only when `verifiedOnly=true`) |

Frontend: `EmissionsCalculator` (resource type, quantity, unit → preview) and the `/dashboard/calculator`
page.

---

## Demo data and seed

- Base seed: `backend/prisma/seed/index.ts` (users, org, branches, departments, sample factors).
- Emissions seed: `backend/prisma/seed/emissions.ts` (branches, departments, 5 global sample factors,
  31 consumption records + `EmissionRecord` rows; idempotent).
- Both now run via `npm run seed` in the backend (dotenv is loaded). The standalone script
  `npx tsx prisma/seed/emissions.ts` still works.

## Tests

- Backend: Vitest/Supertest, 125 tests across 15 files (branches, departments, consumption,
  emission factors, emissions engine + API, organizations, users, auth, evidence, verification,
  notifications, audit, health, rate limit).
- Frontend: no test script (lint + typecheck + build only).
- Key tests added for this role: calculator unit tests (scopes, unit conversions, invalid input,
  snapshot preservation), consumption overlap (overlap, adjacent, REJECTED ignored, edit
  self-ignored, edit overlapping another record), missing factor (422 on create/update/submit).

## Decisions log

See `docs/DECISIONS.md` (D-007 overlap rejection, D-008 missing factor 422, D-009 route kept as
`/api/v1/consumption-records`).
