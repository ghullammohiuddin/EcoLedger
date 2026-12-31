# Role B: Emissions Core

**Owner:** Bakhtawar
Read `PROJECT_CONTEXT.md` first. This file adds what is specific to your role.

## Mission
Build the heart of EcoLedger: record how much energy, fuel and water each department uses, convert it into
carbon emissions with a tested calculator, and provide emissions totals that everyone else (targets,
dashboards, reports) builds on.

## You own (folders)
- `backend/src/modules/` → `branches`, `departments`, `consumption`, `emission-factors`, `emissions`
- `frontend/src/features/` → `organization-structure`, `consumption`, `emissions-calculator`
- `backend/prisma/seed/emissions.ts` (demo data)

## Do not edit without asking
`schema.prisma` (ask Role A with the exact change), middleware, other roles' folders.

## Deliverables

### Phase 0 (Days 1 to 3)
- [x] Take over the Branch module from Role A after the example is done; study its structure and ask your assistant to explain it
- [x] Complete the starter task (clone, run, small change, pull request)
- [x] **Data prep (no code needed):** put a spreadsheet in `docs/demo-data/` with 6 to 12 months of sample consumption for 3 branches and a sample emission-factor table (clearly labelled demo values). This becomes the seed script.
- [x] **Calculator test cases on paper:** a table in `docs/calculator-test-cases.md` (input, factor, expected result) covering each scope, unit conversions and invalid input

### Phase 1 (Days 4 to 8, Dec 28 to Jan 1)
- [x] **Demo seed script by Day 5:** 6 to 12 months of realistic consumption data across 3 branches and several departments, plus sample emission factors. Role D needs this to build charts.
- [x] Branches and departments: create, edit, list, delete (Organization Admin)
- [x] Emission factors: list, create, edit (Sustainability Manager, Organization Admin), with scope, unit and a source label. Seed global sample defaults labelled "Sample (demo data)".
- [x] **Calculator engine** (pure functions, no database inside): `calculateEmissions(quantity, unit, factor)`, unit conversion, scope assignment. Rules: electricity purchased = Scope 2; fuel burned in company vehicles or generators = Scope 1; business travel and purchased goods and services = Scope 3 (simplified).
- [x] Unit tests for the calculator: each scope, unit conversion, zero and negative input rejected, factor snapshot preserved

### Phase 2 (Days 9 to 13, Jan 2 to 6)
- [x] Consumption records: entry form, list with filters (branch, department, resource, period), edit while `DRAFT`, submit for verification (status `SUBMITTED`)
- [x] When a record is saved or submitted, create or update its `EmissionRecord` with the factor snapshot
- [x] Carbon footprint calculator page: a "what if" screen where anyone with access enters usage and sees emissions without saving
- [x] Emissions summary endpoint for others to use (see below)
- [x] Notify the auditor group when a record is submitted (use Role A's `notify()`)

### Phase 3 to 4 (Days 14 to 20)
- [x] Bug fixes, edge cases (overlapping periods, missing factors), more tests
- [x] Help Role D with analytics queries and the report content
- [ ] Screenshots and description of your modules for the report

## API you provide (draft, prefix `/api/v1`)
`/branches`, `/departments` (CRUD); `/consumption-records` (CRUD, `POST /:id/submit`);
`/emission-factors` (CRUD); `POST /emissions/calculate` (preview, no save);
`GET /emissions/summary?groupBy=scope|branch|department|month&from=&to=&verifiedOnly=true`.

## You provide to others
- Demo seed data by **Day 5** (Role D)
- `emissions/summary` by **Day 8** (Roles C and D need it for targets, dashboards and reports)
- Submitted records visible to the auditor queue (Role C)

## You depend on
- Role A: auth, tenant middleware, schema changes, `notify()`, `audit.log()`

## Acceptance criteria
- Emissions equal quantity × factor, to a stated precision, and old records do not change when a factor is edited
- A Department Manager can only enter and see records for their own department; an auditor cannot edit records
- `verifiedOnly=true` counts only `VERIFIED` records
- Calculator tests pass in CI

## Paste this to your Claude to start
> I am Role B (Emissions Core) on the EcoLedger project. Read PROJECT_CONTEXT.md and ROLE_B_BAKHTAWAR_EMISSIONS.md in
> this repo. First study the Branch example module and explain its structure to me. Then build, in this order:
> the demo seed script, emission factors, the pure calculator functions with unit tests, then consumption
> records. Never change schema.prisma yourself; tell me exactly what change to request from Role A.
