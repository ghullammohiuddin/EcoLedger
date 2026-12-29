# EcoLedger API & Data Contract (Draft v1)

> **Status:** Draft — to be confirmed on the kickoff call and kept in sync with `backend/prisma/schema.prisma`.
> Only Role A modifies `schema.prisma` and migrations. Any contract change should be agreed first and logged in `docs/DECISIONS.md`.

---

## 1. Conventions

- **Base path:** `/api/v1`
- **Format:** JSON REST
- **Dates:** ISO 8601 strings (UTC)
- **Authentication:** JWT access & refresh tokens in `httpOnly` cookies
- **Tenant scoping:** `organizationId` is ALWAYS read from the verified auth token — never from request body or query params (except Platform Admin cross-tenant endpoints).

### Response Envelopes

**Success (single item):**
```json
{ "success": true, "data": { } }
```

**Success (paginated list, `?page=1&limit=20`):**
```json
{
  "success": true,
  "data": [],
  "meta": { "page": 1, "limit": 20, "total": 0 }
}
```

**Error:**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable message",
    "details": {}
  }
}
```

---

## 2. Enums

| Enum | Values |
|---|---|
| `Role` | `PLATFORM_ADMIN`, `ORG_ADMIN`, `SUSTAINABILITY_MANAGER`, `DEPT_MANAGER`, `SUPPLIER`, `AUDITOR` |
| `OrgStatus` | `ACTIVE`, `SUSPENDED` |
| `ResourceType` | `ELECTRICITY`, `FUEL`, `WATER`, `TRAVEL`, `PURCHASED_GOODS` |
| `ConsumptionStatus` | `DRAFT`, `SUBMITTED`, `VERIFIED`, `REJECTED` |
| `EmissionScope` | `SCOPE_1`, `SCOPE_2`, `SCOPE_3` |
| `VerificationDecision` | `APPROVED`, `REJECTED` |
| `AssessmentStatus` | `DRAFT`, `SUBMITTED`, `REVIEWED` |
| `NotificationType` | `INFO`, `CONSUMPTION_SUBMITTED`, `CONSUMPTION_VERIFIED`, `CONSUMPTION_REJECTED`, `SUPPLIER_INVITED`, `ASSESSMENT_SUBMITTED`, `REPORT_READY` |

### Consumption Status Machine
```text
DRAFT → SUBMITTED → VERIFIED
                  → REJECTED → DRAFT (for edits and resubmission)
```
Official ESG reports and target progress calculations use **`VERIFIED` records only**.

---

## 3. Core Entities (v1)

| Entity | Key Fields |
|---|---|
| `Organization` | `id`, `name`, `industry`, `status`, `createdAt`, `updatedAt` |
| `User` | `id`, `email`, `passwordHash`, `name`, `emailVerified`, `role`, `organizationId?`, `branchId?`, `departmentId?`, `isActive` |
| `Branch` | `id`, `organizationId`, `name`, `location`, `createdAt`, `updatedAt` |
| `Department` | `id`, `organizationId`, `branchId`, `name`, `createdAt`, `updatedAt` |
| `ConsumptionRecord` | `id`, `organizationId`, `branchId`, `departmentId`, `resourceType`, `quantity`, `unit`, `periodStart`, `periodEnd`, `status`, `enteredById` |
| `EmissionFactor` | `id`, `organizationId?` (null = global default), `resourceType`, `unit`, `kgCO2ePerUnit`, `scope`, `sourceLabel`, `validFrom` |
| `EmissionRecord` | `id`, `organizationId`, `consumptionRecordId`, `factorId?`, `factorSnapshot` (JSON / numeric snapshot), `kgCO2e`, `scope` |
| `Evidence` | `id`, `organizationId`, `consumptionRecordId`, `fileUrl`, `fileName`, `mimeType`, `sizeBytes`, `uploadedById` |
| `Verification` | `id`, `organizationId`, `consumptionRecordId`, `auditorId`, `decision`, `comment`, `createdAt` |
| `Target` | `id`, `organizationId`, `branchId?`, `metric`, `baselineYear`, `baselineValue`, `reductionPercent`, `deadline` |
| `Supplier` | `id`, `organizationId`, `name`, `contactEmail`, `contactUserId?` |
| `AssessmentTemplate` | `id`, `name`, `questions` (JSON), `isActive` |
| `Assessment` | `id`, `organizationId`, `supplierId`, `templateId`, `answers` (JSON), `score`, `status`, `submittedAt?`, `reviewedById?` |
| `Report` | `id`, `organizationId`, `title`, `periodStart`, `periodEnd`, `snapshot` (JSON), `fileUrl?`, `isPublic`, `createdById` |
| `Inquiry` | `id`, `name`, `email`, `company?`, `message`, `createdAt` |
| `Notification` | `id`, `organizationId?`, `userId`, `type`, `message`, `meta?`, `readAt?`, `createdAt` |
| `AuditLog` | `id`, `organizationId?`, `userId`, `action`, `entity`, `entityId`, `meta?`, `createdAt` |

---

## 4. Roles & Permissions Matrix (Draft)

| Area | Platform Admin | Org Admin | Sust. Manager | Dept Manager | Supplier | Auditor |
|---|---|---|---|---|---|---|
| Organizations & users | manage all | manage own org | — | — | — | — |
| Branches & departments | — | manage | view | view own | — | view |
| Consumption records | — | view | view all | create/edit own dept | — | view |
| Emission factors | global defaults | override | manage | view | — | view |
| Verification | — | view | view | view own status | — | approve/reject |
| Suppliers & assessments | — | manage | review | — | submit own | view |
| Targets | — | view | manage | view | — | view |
| ESG reports | — | view | generate/export | — | — | view |
| Audit log | all | own org | — | — | — | own org |

---

## 5. Planned API Endpoints (`/api/v1`)

### Health
- `GET /health` — API health check (public)

### Auth & Platform (Role A)
- `POST /auth/register` — Create organization + Org Admin account
- `POST /auth/login` — Set `httpOnly` access/refresh cookies
- `POST /auth/logout` — Clear cookies
- `POST /auth/refresh` — Rotate access token
- `POST /auth/verify-email` — Verify email token
- `POST /auth/forgot-password` — Request password reset email
- `POST /auth/reset-password` — Set new password with reset token
- `GET /auth/me` — Current authenticated user profile
- `GET/POST/PATCH /organizations` — Platform Admin org management
- `GET/POST/PATCH /users` — List, invite, update role/branch, deactivate
- `GET /notifications` — List current user notifications
- `PATCH /notifications/:id/read` — Mark notification as read
- `GET /audit-logs` — Filtered audit logs (Platform Admin all, Org Admin/Auditor own org)

### Emissions Core (Role B; Branch example built first by Role A)
- `GET/POST/PATCH/DELETE /branches`
- `GET/POST/PATCH/DELETE /departments`
- `GET/POST/PATCH/DELETE /emission-factors`
- `GET/POST/PATCH /consumption`
- `POST /consumption/:id/submit` — Transition `DRAFT → SUBMITTED`
- `POST /emissions/calculate` — Pure "what-if" calculation (does not persist)
- `GET /emissions/summary` — Aggregated emissions by scope, branch, department, period (`VERIFIED` by default)

### Verification, Suppliers & Targets (Role C)
- `GET/POST/DELETE /consumption/:id/evidence`
- `GET /verification/queue` — List `SUBMITTED` records with evidence
- `POST /verification/:consumptionRecordId` — Approve or reject (comment required on reject)
- `GET /verification/:consumptionRecordId/history`
- `GET/POST/PATCH /suppliers`
- `GET /assessment-templates/active`
- `GET/POST/PATCH /assessments`
- `POST /assessments/:id/submit`
- `POST /assessments/:id/review`
- `GET/POST/PATCH/DELETE /targets`

### Public Site, Reports & Optional AI (Role D)
- `POST /inquiries` — Public business inquiry / assessment form (rate-limited). Body: `{name, email, company?, phone?, type, message, details?}` where `type` ∈ {BUSINESS_INQUIRY, CONTACT, SUSTAINABILITY_ASSESSMENT}
- `GET /public/reports` — Published environmental ESG reports (no auth)
- `GET/POST /reports` — Generate and list organization ESG reports (`VERIFIED` data only)
- `GET /reports/:id/export?format=pdf|csv` — Export ESG report
- `POST /ai/anomalies` *(optional, post-MVP)*
- `POST /ai/narrative` *(optional, post-MVP)*
