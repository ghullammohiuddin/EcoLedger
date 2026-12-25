# Role A: Platform and Security (Technical Lead)

**Owner:** Team lead
Read `PROJECT_CONTEXT.md` first. This file adds what is specific to your role.

## Mission
Build the foundation everyone else stands on: repo, auth, access control, tenant isolation, schema,
helpers for audit and notifications, CI/CD and deployment. Review every pull request. You are the
only person who changes the database schema.

## You own (folders)
- `docker-compose.yml`, `.github/`, `docs/`
- `backend/prisma/schema.prisma`, `backend/prisma/migrations/`, base seed
- `backend/src/middleware/`, `backend/src/lib/`
- `backend/src/modules/` → `auth`, `users`, `organizations`, `audit`, `notifications`
- `frontend/src/app/(auth)/`, `frontend/src/app/(dashboard)/admin/`, `frontend/src/lib/api.ts`
- `frontend/src/components/shared/` (the initial UI shell; Role D extends it after Day 3)

## Do not edit without asking
Other roles' module and feature folders. If you must fix something there, open a PR and tag the owner.

## Deliverables

### Phase 0 (Days 1 to 3, Dec 25 to 27): unblock everyone
- [ ] GitHub repo, protected `main`, all members invited, CODEOWNERS, PR template, Projects board with one issue per task
- [ ] Monorepo scaffold, `docker-compose.yml` with PostgreSQL, `.env.example` files, README
- [ ] CI: install, lint, test, build on every PR
- [ ] Kickoff call: agree the entities and endpoints, write them into `docs/CONTRACT.md`
- [ ] `schema.prisma` v1 (see the draft in `PROJECT_CONTEXT.md`), first migration, base seed (Platform Admin, one demo organization, one user per role)
- [ ] Auth skeleton: login, `me`, token cookies; `requireRole()` and tenant middleware
- [ ] **UI shell** (the others depend on it): shadcn/ui and Tailwind theme tokens, page layout, role-aware sidebar and header, base table, form field, modal and toast components. Build this before the Branch example so the example uses it.
- [ ] **Example module: Branch** built end to end (schema, route, controller, service, Zod schema, test, list and create screens) so everyone can copy its pattern. Hand it to Role B afterwards.
- [ ] First empty deployment (frontend on Vercel, API on Render or Railway, database on Neon)

### Phase 1 (Days 4 to 8)
- [ ] Registration (creates organization and Organization Admin), email verification, forgot and reset password
- [ ] Mailer helper (Mailtrap in dev, free email API in production)
- [ ] `audit.log()` helper and `AuditLog` model; `GET /audit-logs` with filters (Role C builds the viewer UI)
- [ ] `notify()` helper: saves a Notification, emits over Socket.IO, optionally sends email; `GET /notifications`, mark as read (Role D builds the bell UI)
- [ ] Platform Admin screens: organizations and users. Organization Admin screens: users, invites, assign role and branch
- [ ] Security: Helmet, CORS, rate limiting, central error handler, request logging

### Phase 2 to 3 (Days 9 to 16)
- [ ] Review PRs daily; resolve schema change requests within the same day
- [ ] Integration: make sure each role's endpoints enforce RBAC and tenant filters
- [ ] E2E tests (Playwright) for: register and verify, login per role, submit and verify a consumption record, generate a report

### Phase 4 (Days 17 to 20)
- [ ] Final deployment, environment variables checked, free-tier sleeping and expiry handled (use Neon, not Render's free Postgres)
- [ ] README, demo accounts for every role, ERD export, report sections on architecture, security, testing and deployment
- [ ] Demo video support

## API you provide (draft, prefix `/api/v1`)
`POST /auth/register`, `/auth/login`, `/auth/logout`, `/auth/refresh`, `/auth/verify-email`,
`/auth/forgot-password`, `/auth/reset-password`, `GET /auth/me`;
`/organizations` (Platform Admin); `/users` (list, invite, update role, deactivate);
`GET /notifications`, `PATCH /notifications/:id/read`; `GET /audit-logs`.

## You provide to others
- Auth and tenant middleware by **Day 3**
- Schema changes within a day of a request
- `audit.log()` and `notify()` helpers by **Day 6**

## Acceptance criteria
- A user from organization X can never read or change data of organization Y (test it)
- Every protected route rejects the wrong role with a 403
- Passwords hashed, cookies httpOnly, rate limiting on auth routes
- CI is green on `main` at all times; every merge to `main` redeploys

## Paste this to your Claude to start
> I am Role A (Platform and Security, technical lead) on the EcoLedger project. Read PROJECT_CONTEXT.md and
> ROLE_A_TEAM_LEAD_PLATFORM.md in this repo. Start with the Phase 0 checklist: scaffold the monorepo, Docker Compose
> with PostgreSQL, CI, the Prisma schema v1 and the Branch example module end to end. Work in small steps,
> explain each step in plain language, and follow the architecture rules exactly.
