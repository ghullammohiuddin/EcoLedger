# EcoLedger: Project Context (read this first)

Shared by all four team members and all four AI assistants. Keep this file in the repo root.
If a role file conflicts with this file, ask the technical lead (Role A) before acting.

---

## 1. What we are building

**EcoLedger: Carbon Footprint & Sustainability Management** (Project 16 in `Web_Technology_Projects.docx`).
A university full-stack team project: 4 members, about 20 days, built with AI assistance.

**Objective (from the brief):** a centralized platform to measure, monitor and manage environmental impact:
energy, fuel and water use, carbon emissions, supplier sustainability and ESG reporting across multiple branches.

**The core loop in one line:** companies enter resource usage, the system calculates carbon emissions,
tracks progress toward reduction targets, auditors verify the evidence, and the system produces an
environmental (ESG) report.

### Public website (open to everyone, no login)
Company profile, sustainability services and environmental solutions; published sustainability reports
and environmental achievements; corporate ESG profile, targets and initiatives; sustainability
assessment and business inquiry forms.

### User roles
| Role | Purpose |
|---|---|
| Platform Admin | Manages the platform, organizations, users and permissions |
| Organization Admin | Controls branches, departments and organization settings |
| Sustainability Manager | Oversees emissions tracking, targets and ESG reporting |
| Department Manager | Records and monitors departmental resource consumption |
| Supplier | Submits environmental information and assessment records |
| Auditor | Reviews environmental data, evidence and reports |

### The 9 required modules
1. Multi-Branch Management
2. Resource Consumption Tracking
3. Scope 1, 2 and 3 Emissions Management
4. Carbon Footprint Calculator
5. Supplier Sustainability Assessment
6. Environmental Target Management
7. Evidence and Audit Management
8. ESG Reporting
9. Reports and Analytics

### Mandatory for every project (from the document)
Authentication (registration, login, email verification, password reset); RBAC with permissions and
protected routes; multi-tenancy with isolated company data; separate role-based dashboards; approval
workflows and state management; a normalized relational schema; email, in-app and real-time
notifications; KPIs, charts and exportable reports; rate limiting, validation and secure sessions;
activity logs; unit, integration and E2E tests; Docker, environment configuration and CI/CD; a live
deployment with basic SEO on the public site.

### Scope decisions (to finish in 20 days)
- ESG report covers the **environmental** side only. Call it a "sustainability / environmental ESG report".
- Scope 3 is limited to **2 simple categories** (business travel, purchased goods and services using a simplified spend-based factor).
- Emission factors in the demo are **sample values**, clearly labelled "Sample (demo data)", and configurable.
- Redis is not used. Add it only if the lead decides rate limiting needs it.
- The AI feature is optional and starts only after the core is deployed (anomaly flags, ESG narrative draft).

---

## 2. Team, roles and timeline

| Role | Name | Owns |
|---|---|---|
| **A: Platform and security** (technical lead) | Team lead | Auth, RBAC, tenancy, schema and migrations, audit and notification helpers, UI shell, Docker, CI/CD, deployment |
| **B: Emissions core** | Bakhtawar | Branches and departments, consumption entry, emission factors, calculator, emissions aggregation |
| **C: Verification and suppliers** | Hameed | Evidence upload, auditor workflow, suppliers and assessments, targets, audit-log viewer UI; also the team's Git steward |
| **D: Public face and reporting** | Amna | Stitch prototypes, extended UI kit, public website and SEO, dashboards, analytics, ESG report and export, optional AI |

Day 1 is **Dec 25, 2026**. Adjust if your instructor's date differs.

| Phase | Days | Dates | Goal |
|---|---|---|---|
| 0 | 1 to 3 | Dec 25 to 27 | Foundation: repo, CI, schema v1, auth skeleton, UI shell (shadcn/ui, layout, sidebar), Branch example module, empty deployment; Stitch prototypes of the key screens |
| 1 | 4 to 8 | Dec 28 to Jan 1 | Core features per role, demo seed data |
| 2 | 9 to 13 | Jan 2 to 6 | Remaining features and cross-role integration |
| 3 | 14 to 16 | Jan 7 to 9 | Integration, bug fixes, **feature freeze on Jan 9** |
| 4 | 17 to 20 | Jan 10 to 13 | Tests, SEO, report, video, final deployment, submission |

---

## 3. Confirmed tech stack

| Layer | Choice |
|---|---|
| Frontend | One **Next.js** app (App Router, React, TypeScript): public pages (server-rendered) and role dashboards in the same app |
| UI | Tailwind CSS + shadcn/ui, Recharts for charts |
| Backend | Node.js + **Express** + TypeScript |
| Database | PostgreSQL + Prisma ORM |
| Real-time | Socket.IO |
| Auth | JWT access and refresh tokens in httpOnly cookies |
| Validation | Zod |
| Email | Nodemailer (Mailtrap in dev, a free email API service in production) |
| File storage | A free-tier storage service for evidence files |
| Reports | Server-side PDF generation plus CSV export |
| Tests | Vitest or Jest, Supertest (API), Playwright (E2E) |
| Infra | Docker (Postgres in Compose), GitHub Actions |
| Hosting | Vercel (frontend), Render or Railway (API), Neon (database). Do **not** use Render's free Postgres for the final submission: it expires after 30 days |

Do not add new libraries or services without asking the lead.

### 3b. Design and prototyping (Google Stitch)

There are no sketches or Figma files. Early prototypes are made in **Google Stitch** (a free Google Labs
tool). Generation is limited by daily credits and the tool is experimental, so features and limits can change.

- **Owner:** Amna (Role D). Everyone else sends her the list of screens they need.
- **Day 1:** agree one design direction (colors, font, tone: calm, professional, environmental). Then generate
  screens in priority order so the daily credits go to what matters: (1) public home, (2) login and register,
  (3) dashboard layout with sidebar, (4) consumption entry form and list, (5) auditor queue, (6) ESG report
  preview, (7) everything else.
- Export HTML/CSS (Tailwind) for each screen into `docs/design/<screen-name>/` as a **visual reference**.
- **Implementation rule:** each assistant rebuilds the reference as Next.js components with shadcn/ui and the
  shared Tailwind theme. Never paste exported HTML into the app unchanged. Stitch output can look generic or
  inconsistent, so Amna refines the prompts and the lead keeps the theme tokens in one place.
- If a screen has no prototype yet, build it from the UI shell patterns. Never wait for Stitch.

---

## 4. Repository layout

```
ecoledger/
  PROJECT_CONTEXT.md
  README.md
  docker-compose.yml
  .github/workflows/ci.yml
  docs/
    CONTRACT.md          # entities and API endpoints agreed by the team
    DECISIONS.md         # short log of decisions
  backend/
    prisma/ (schema.prisma, migrations/, seed/)
    src/
      middleware/        # auth, rbac, tenant, validate, error handler, rate limit
      lib/               # prisma client, mailer, socket, logger, audit, notify
      modules/<module>/  # routes, controller, service, schema (zod), tests
    .env.example
  frontend/
    src/
      app/(public)/      # public website
      app/(auth)/        # login, register, verify, reset
      app/(dashboard)/   # role dashboards
      components/ui/     # shadcn primitives
      components/shared/ # layout, tables, forms (UI kit)
      features/<name>/   # feature-owned components, hooks, api calls
      lib/api.ts         # the one fetch wrapper
    .env.example
```

Each member works inside **their own module and feature folders**. Editing someone else's folder needs a message in the group chat first.

---

## 5. Architecture rules (non-negotiable)

1. **Backend layering:** route → controller → service → Prisma. Business logic lives only in services. Controllers stay thin.
2. **Tenant isolation:** every tenant-owned table has `organizationId`. Every query filters by the `organizationId` taken from the **verified token**. Never take `organizationId` from the request body or query for scoping. Platform Admin is the only cross-tenant role.
3. **RBAC:** every protected route uses `requireRole(...)`. The frontend hides what a role can't use, but the backend is the source of truth.
4. **Validation:** every request body and query has a Zod schema.
5. **Errors:** throw `AppError(code, message, status)`. One central error handler. Never leak stack traces.
6. **Audit and notifications:** call `audit.log(...)` on create, update, delete, approve, reject and login. Call `notify(...)` for events users must see.
7. **Emission calculation:** `emissions = quantity × factor`. Store a **snapshot** of the factor used on the emission record so old results never change when factors change. Keep the calculator as pure, tested functions.
8. **Consumption status machine:** `DRAFT → SUBMITTED → VERIFIED | REJECTED`; a rejected record returns to `DRAFT` for edits. **Official reports and target progress use `VERIFIED` records only.**
9. **Secrets** live only in environment variables. Never commit `.env`.
10. **Follow the example module.** The lead builds the Branch module end to end first. Copy its structure, naming and style for every new module.

---

## 6. Conventions

**API:** base path `/api/v1`, JSON, REST.
- Success: `{ "success": true, "data": ... }`
- Error: `{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "...", "details": ... } }`
- Lists: `?page=1&limit=20`, response includes `meta: { page, limit, total }`
- Dates: ISO 8601 strings

**Naming:** files `kebab-case`; React components `PascalCase`; variables and functions `camelCase`; enums `UPPER_SNAKE_CASE`.

**Backend module files:** one folder per module, named after the resource in plural kebab-case (`branches`,
`consumption-records`). Every file inside starts with the module name and uses exactly these suffixes:
`<module>.routes.ts`, `<module>.controller.ts`, `<module>.service.ts`, `<module>.schema.ts` (Zod),
`<module>.test.ts`. Example: `modules/branches/branches.routes.ts`. There is exactly one routes file per
module, so never create both `branch.route.ts` and `branches.routes.ts`. Copy these names from the Branch example.

**Git (GitHub Flow):**
- `main` is protected. No direct pushes.
- Branches: `feat/<area>-<thing>`, `fix/<thing>`, `docs/<thing>`.
- Small pull requests (under a day of work). At least **1 review**. CI must pass. **Squash merge.**
- Pull or rebase from `main` **at least once a day**.
- Commit messages follow Conventional Commits: `feat:`, `fix:`, `docs:`, `test:`, `chore:`.
- Schema changes go in their **own small PR**, merged quickly, announced in the chat. Never edit a migration that is already merged.
- If `package-lock.json` conflicts: take `main`'s version and rerun `npm install`.

**Definition of done (every task):**
- Works locally and in the deployed environment
- Validation and RBAC in place; tenant filter applied
- At least one test for the main logic
- Loading, empty and error states in the UI
- PR reviewed and merged; issue closed

---

## 7. Roles and permissions (draft, finalize on the kickoff call)

| Area | Platform Admin | Org Admin | Sust. Manager | Dept Manager | Supplier | Auditor |
|---|---|---|---|---|---|---|
| Organizations and users | manage all | manage own org | none | none | none | none |
| Branches and departments | none | manage | view | view own | none | view |
| Consumption records | none | view | view all | create and edit own department | none | view |
| Emission factors | global defaults | override | manage | view | none | view |
| Verification | none | view | view | view own status | none | approve or reject |
| Suppliers and assessments | none | manage | review | none | submit own | view |
| Targets | none | view | manage | view | none | view |
| ESG reports | none | view | generate and export | none | none | view |
| Audit log | all | own org | none | none | none | own org |

---

## 8. Draft data model (v1, owned by Role A, confirm on the kickoff call)

- **Organization** (tenant): name, industry, status
- **User**: email, passwordHash, emailVerified, role, organizationId (null for Platform Admin), branchId and departmentId (optional), isActive
- **Branch**: organizationId, name, location
- **Department**: branchId, name
- **ConsumptionRecord**: organizationId, branchId, departmentId, resourceType (ELECTRICITY, FUEL, WATER, TRAVEL, PURCHASED_GOODS), quantity, unit, periodStart, periodEnd, status, enteredById
- **EmissionFactor**: organizationId (null = global default), resourceType, unit, kgCO2ePerUnit, scope (1, 2 or 3), source label, validFrom
- **EmissionRecord**: consumptionRecordId, factorSnapshot, kgCO2e, scope
- **Evidence**: consumptionRecordId, fileUrl, fileName, uploadedById
- **Verification**: consumptionRecordId, auditorId, decision, comment, createdAt
- **Target**: organizationId, branchId (optional), metric, baselineYear, baselineValue, reductionPercent, deadline
- **Supplier**: organizationId, name, contactUserId
- **AssessmentTemplate** and **Assessment**: supplierId, answers (JSON), score, status, submittedAt, reviewedById
- **Report**: organizationId, periodStart, periodEnd, snapshot (JSON), fileUrl, createdById
- **Inquiry**: name, email, message (public form)
- **Notification**: userId, type, message, readAt
- **AuditLog**: organizationId, userId, action, entity, entityId, meta, createdAt

---

## 9. Getting started

Prerequisites: Node.js LTS, Git, Docker Desktop.

```bash
git clone <repo-url> && cd ecoledger
docker compose up -d db
cd backend && cp .env.example .env && npm install
npx prisma migrate dev && npm run seed && npm run dev
# in a second terminal
cd frontend && cp .env.example .env.local && npm install && npm run dev
```

Required environment variables (names only): `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`,
`FRONTEND_URL`, `BACKEND_URL`, `EMAIL_API_KEY` (or SMTP settings), `STORAGE_*`, `NEXT_PUBLIC_API_URL`.

**Starter task for each member (about 45 minutes):** clone and run the project; create a branch; make a
small visible change (for example, change the heading text on the home page); open a pull request; ask
your assistant to explain what changed. This confirms your setup, Git and AI workflow work.

---

## 10. Rules for every AI assistant working on this repo

1. Read this file and your role file before writing any code.
2. Work only in the folders your role owns. If a change is needed elsewhere, stop and tell your human.
3. Follow the lead's example module for structure, naming and error handling.
4. Never change `schema.prisma` or migrations. Ask the lead (Role A) with the exact change needed.
5. Never trust `organizationId` or role from the client. Use the verified token.
6. Keep pull requests small and focused. One feature per branch.
7. Write at least one test for the main logic.
8. Never hardcode secrets or commit `.env`.
9. Explain what you built in plain language so the human can describe it in the viva.
10. Do not invent real-world emission factor numbers. Use clearly labelled sample values.
11. For UI work, use the Stitch reference screens in `docs/design/` as a visual guide, but build with the shared Tailwind theme and shadcn/ui components. Never paste exported HTML into the app unchanged.
12. **AI tools and limits:** Antigravity's free tier has a weekly limit and can lock you out for about 6 days once it is used up. It loads `AGENTS.md` from the repo root automatically. Use the plan below so the limits last all 20 days.

### Making the free AI limits last

- **Antigravity (free tier): scarce, use for big jobs only.** Scaffolding, multi-file changes, the first draft of a new module. Check your remaining quota before starting a big task.
- **GitHub Copilot in VS Code: the everyday tool.** Apply for the Student plan today through GitHub Education (verification can take time); use the Free plan until then. When you switch tools, start the session with the first prompt from your role file, because Copilot will not load `AGENTS.md` the same way.
- **A free chat assistant** for explanations, planning and understanding error messages (paste the file or error in).
- **Copy, don't regenerate.** Every new module starts by copying the Branch example and changing names and fields.
- **Plan first, then build.** Ask for a short plan with no code, approve it, then ask for one small piece at a time.
- **Precise prompts.** Name the exact files, say what "done" looks like and what not to touch.
- **Stop loops.** If a fix fails twice, stop, read the error yourself or ask a chat assistant to explain it.
- **Commit after every working step,** so a failed attempt is cheap to undo.
- **Read the context files once per session.** Do not ask the agent to re-read everything.
- **Before you run out,** write in your role file what is done and what is next, so you can continue in another tool.
- **Tell the group chat when you are locked out,** so work can be rebalanced.

---

## 11. Submission checklist (see the submission guide at the end of the document for the full list)

- Deployed project with a working live link
- Complete frontend and backend code with README, setup steps and `.env.example` (no `node_modules`, build folders or real secrets)
- GitHub repository link and **demo login details for every role**
- Project report: title page and abstract; problem statement and objectives; user roles and requirements; system architecture and tech stack; database design (ERD and schema); screenshots of each module; security, testing and deployment summary; SEO work done; AI feature (if any); limitations and future work; references
- Demo video: public website first, then each role's main workflows, notifications, dashboards and reports, and the live URL