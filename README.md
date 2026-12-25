# EcoLedger

**Carbon Footprint & Sustainability Management Platform** (Multi-tenant SaaS + Public ESG Showcase)

EcoLedger helps organizations measure, monitor, verify, and report their environmental impact across multiple branches and departments:

> **Core loop:** record resource consumption → calculate carbon emissions (with immutable factor snapshots) → track progress toward reduction targets → auditors verify evidence → generate an environmental ESG report (PDF/CSV).

Read [PROJECT_CONTEXT.md](./PROJECT_CONTEXT.md) and [AGENTS.md](./AGENTS.md) before making changes.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js (App Router, React, TypeScript), Tailwind CSS, shadcn/ui, Recharts |
| Backend | Node.js, Express, TypeScript, Zod |
| Database | PostgreSQL 16, Prisma ORM |
| Real-time | Socket.IO |
| Auth | JWT access + refresh tokens in `httpOnly` cookies |
| Testing | Vitest/Jest, Supertest (API), Playwright (E2E) |
| Infra | Docker Compose (local Postgres), GitHub Actions CI |

---

## Repository Layout

```text
ecoledger/
├── AGENTS.md                 # AI assistant instructions
├── PROJECT_CONTEXT.md        # Shared architecture, roles, and conventions
├── ROLE_*.md                 # Per-role ownership and deliverables
├── docker-compose.yml        # Local PostgreSQL
├── .github/
│   ├── CODEOWNERS
│   ├── pull_request_template.md
│   └── workflows/ci.yml
├── docs/
│   ├── CONTRACT.md           # Agreed entities, enums, and API contract
│   ├── DECISIONS.md          # Short architecture decision log
│   └── design/               # Google Stitch visual references (Role D)
├── backend/                  # Express + TypeScript + Prisma API
└── frontend/                 # Next.js App Router (public + auth + dashboards)
```

---

## Getting Started (Local Development)

### Prerequisites
- Node.js LTS (20+ or 22+)
- Git
- Docker Desktop (for local PostgreSQL)

### Run locally

```bash
# 1. Start PostgreSQL
docker compose up -d db

# 2. Backend setup
cd backend
cp .env.example .env
npm install
npx prisma migrate dev
npm run seed
npm run dev

# 3. Frontend setup (in a second terminal)
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

*(Note: `backend/` and `frontend/` apps are being scaffolded in Phase 0.)*

---

## Team Roles

| Role | Area |
|---|---|
| **Role A** | Platform & Security (Technical Lead): repo, auth, RBAC, tenancy, schema, audit/notify helpers, UI shell, CI/CD, deployment |
| **Role B** | Emissions Core: branches, departments, consumption, emission factors, calculator, emissions aggregation |
| **Role C** | Verification & Suppliers (Git Steward): evidence upload, auditor workflow, suppliers & assessments, targets, audit-log viewer |
| **Role D** | Public Face & Reporting: Stitch prototypes, extended UI kit, public site & SEO, dashboards, analytics, ESG reports, optional AI |

---

## Git Workflow

- `main` is protected — **no direct pushes**.
- Branch naming: `feat/<area>-<thing>`, `fix/<thing>`, `docs/<thing>`, `chore/<thing>`.
- Commit messages follow **Conventional Commits**: `feat:`, `fix:`, `docs:`, `test:`, `chore:`.
- Small PRs with at least **1 review**, passing CI, **squash merge**.
- Never commit `.env` or real secrets.

---

## Demo Accounts

Demo credentials for all 6 roles will be added here once the base seed script is implemented in Phase 0.