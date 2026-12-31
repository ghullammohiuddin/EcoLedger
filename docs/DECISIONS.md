# EcoLedger Decisions Log

Short record of confirmed architecture and scope decisions. Add a new entry whenever the team agrees on a change.

---

## D-001: Monorepo with Next.js + Express + PostgreSQL/Prisma
- **Date:** 2026-12-25
- **Context:** 4-person team, 20-day university project timeline.
- **Decision:** Single GitHub repo containing `backend/` (Express + TypeScript + Prisma + PostgreSQL) and `frontend/` (Next.js App Router + Tailwind + shadcn/ui). No Redis unless rate limiting later requires it.
- **Reason:** Simple onboarding, clear role ownership by folder, matches the confirmed stack in `PROJECT_CONTEXT.md`.

## D-002: Tenant isolation & RBAC enforced on the backend
- **Date:** 2026-12-25
- **Context:** Multi-tenant platform with 6 roles.
- **Decision:** Every tenant-owned table carries `organizationId`. Queries always scope by `organizationId` from the verified JWT cookie (never from client input). Only `PLATFORM_ADMIN` may query cross-tenant.

## D-003: Environmental-only ESG scope & simplified Scope 3
- **Date:** 2026-12-25
- **Context:** Keep MVP achievable within 20 days.
- **Decision:** Reports cover the environmental pillar ("sustainability / environmental ESG report"). Scope 3 is limited to business travel and spend-based purchased goods & services. Emission factors in demo seeds are clearly labelled `"Sample (demo data)"`.

## D-004: Immutable emission factor snapshots
- **Date:** 2026-12-25
- **Context:** Updating emission factors later must not silently rewrite historical reports.
- **Decision:** Each `EmissionRecord` stores a snapshot of the factor used at calculation time. Official reports and target progress use `VERIFIED` records only.

## D-005: Hosting choice
- **Date:** 2026-12-25
- **Context:** Free-tier Postgres on Render expires after 30 days.
- **Decision:** Use Neon for hosted PostgreSQL, Vercel for the Next.js frontend, and Render or Railway for the Express API. Docker Compose is used for local PostgreSQL.

## D-006: Google Stitch as visual reference only
- **Date:** 2026-12-25
- **Context:** No Figma files; Role D uses Google Stitch for early screens.
- **Decision:** Exported Stitch HTML/CSS goes under `docs/design/<screen-name>/` as reference only. App UI is built with the shared Tailwind theme and shadcn/ui components.

## D-007: Overlapping consumption periods are rejected
- **Date:** 2026-12-30
- **Context:** Same organization + branch + department + resource type must not have two records whose periods overlap (newStart <= existingEnd and newEnd >= existingStart). Adjacent periods are allowed.
- **Decision:** Reject create/update with HTTP 409, error code `CONFLICT`. `REJECTED` records and the record being edited are ignored.
- **Reason:** Keeps one period per branch/department/resource so emissions stay unambiguous.

## D-008: Missing emission factor fails fast with HTTP 422
- **Date:** 2026-12-30
- **Context:** When no active emission factor exists for a consumption record's resource type, record creation/update/submit fails.
- **Decision:** HTTP 422, error code `FACTOR_NOT_FOUND`, message `No active emission factor for <resource>. Ask a Sustainability Manager to add one.`
- **Reason:** "Not found" (404) wrongly suggested a missing record; 422 signals invalid configuration of the calculation inputs.

## D-009: Consumption route stays `/api/v1/consumption-records`
- **Date:** 2026-12-30
- **Context:** `docs/CONTRACT.md` drafts `/consumption`, but the implemented route (backend mount + frontend calls) is `/api/v1/consumption-records`, and `PROJECT_CONTEXT.md` conventions name module files `consumption-records`.
- **Decision:** Keep `/api/v1/consumption-records`.
- **Reason:** Matches the conventions and existing code; `docs/CONTRACT.md` should be aligned by the lead.
