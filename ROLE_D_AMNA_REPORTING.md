# Role D: Public Face and Reporting

**Owner:** Amna
Read `PROJECT_CONTEXT.md` first. This file adds what is specific to your role.

## Mission
Own everything people see: the shared UI kit, the public website with SEO, the role dashboards, the
analytics charts, and the ESG report with PDF and CSV export. After the core is deployed, build the
optional AI feature.

## You own (folders)
- `frontend/src/app/(public)/`, `frontend/src/components/`
- `frontend/src/features/` → `dashboards`, `analytics`, `reports`
- `backend/src/modules/` → `reports`, `inquiries`, `ai` (optional)
- `backend/prisma/seed/content.ts` (published reports and public content)

## Do not edit without asking
`schema.prisma` (ask Role A with the exact change), middleware, other roles' folders.

## Deliverables

### Phase 0 (Days 1 to 3, Dec 25 to 27): Stitch prototypes first
The whole team needs the screens early. The lead builds the UI shell (layout, sidebar, base components) at the same time, so you do not need to write the foundation yourself.
- [ ] Complete the starter task (clone, run, small change, pull request)
- [ ] **Google Stitch prototypes** (no sketches or Figma): agree one design direction (colors, font, tone), then generate screens in this order so the daily credits go to what matters: public home, login and register, dashboard layout, consumption form and list, auditor queue, ESG report preview, then the rest. Export HTML/CSS (Tailwind) into `docs/design/<screen-name>/` as a visual reference. Collect screen requests from the other members.
- [ ] Learn the lead's UI shell and the Branch example module; ask your assistant to explain them
- [ ] Notification bell UI (the data comes from Role A's `GET /notifications`)
- [ ] From Day 4: extend the UI kit (loading, empty and error states, status badges) and keep `docs/UI-KIT.md` up to date

### Phase 1 (Days 4 to 8, Dec 28 to Jan 1)
- [ ] **Public website** (server-rendered): Home, About and Services, Sustainability Reports (list and detail), Initiatives and Targets, Sustainability Assessment and Business Inquiry forms, Contact
- [ ] Inquiry form saves to the database (`POST /inquiries`, validated, rate limited)
- [ ] **SEO basics:** page titles and descriptions via the Metadata API, Open Graph tags, `sitemap.xml`, `robots.txt`, canonical URLs, semantic headings, image alt text
- [ ] Dashboard shells for each of the 6 roles with the right navigation

### Phase 2 (Days 9 to 13, Jan 2 to 6)
- [ ] **Analytics charts** using Role B's `emissions/summary`: emissions by scope, trend over time, branch comparison, department comparison, target progress (from Role C)
- [ ] **Role dashboards** with KPI cards: totals, verified share, open verification items, targets status
- [ ] **ESG report:** the Sustainability Manager picks a period; the system builds the report from **verified data only** (emissions by scope, resource use, branch comparison, target progress, supplier results, verification status); preview in the app; export to **PDF and CSV**; store it in `Report` with a data snapshot

### Phase 3 to 4 (Days 14 to 20)
- [ ] **Only after the core is deployed:** optional AI: flag unusual emission values (start with a simple rule such as deviation from the average, then add AI explanation) and draft the report narrative from the data. Keep it behind a switch so a failure never breaks the report.
- [ ] Lighthouse check (performance, accessibility, SEO), responsive check on mobile
- [ ] Report document structure, screenshots of every module, demo video script and recording with Role A

## API you provide (draft, prefix `/api/v1`)
`POST /reports`, `GET /reports`, `GET /reports/:id`, `GET /reports/:id/export?format=pdf|csv`;
`GET /public/reports` (published reports, no login); `POST /inquiries` (public);
`GET /analytics/dashboard` (composes data for the dashboards);
optional `POST /ai/anomalies`, `POST /ai/narrative`.

## You provide to others
- Stitch prototypes of the key screens by **Day 3**, and an extended UI kit by **Day 8** (everyone)
- Dashboards and reports that surface everyone else's data

## You depend on
- Role A: auth and role information, notifications API
- Role B: demo seed data (**Day 5**), `emissions/summary` (**Day 8**)
- Role C: verification statuses and target progress (**Day 10**)
- Until then, build charts against the seed data and mocked responses documented in `docs/CONTRACT.md`

## Acceptance criteria
- Reports never include unverified data, and the report says which period and which data it covers
- PDF and CSV exports open correctly and match what is on screen
- Public pages need no login and have unique titles and descriptions
- No chart or table crashes on empty data

## Paste this to your Claude to start
> I am Role D (Public Face and Reporting) on the EcoLedger project. Read PROJECT_CONTEXT.md and
> ROLE_D_AMNA_REPORTING.md in this repo. First study the Branch example module and explain the frontend structure
> to me. Then build in this order: convert the Stitch reference screens in docs/design/ into pages using the lead's UI shell and shadcn/ui (never paste exported HTML unchanged), extend the UI kit (states, badges, bell),
> then the public website with SEO, dashboard shells, then charts and the ESG report. Never change schema.prisma
> yourself; tell me exactly what change to request from Role A. Explain each piece in plain language so I can
> describe it in the viva.
