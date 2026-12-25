## Summary

<!-- What does this PR change and why? Keep PRs small: one feature or fix per branch. -->

Closes #

## Type of change

- [ ] `feat:` New feature
- [ ] `fix:` Bug fix
- [ ] `docs:` Documentation
- [ ] `test:` Tests
- [ ] `chore:` Tooling, config, or refactor
- [ ] Schema / migration change (must be its own small PR, owned by Role A)

## Role & ownership check

- [ ] Changes stay inside my role's owned folders (or I asked the owner in chat first)
- [ ] I did **not** edit `schema.prisma` or existing migrations without Role A approval
- [ ] No secrets or `.env` files are committed

## Definition of Done

- [ ] Works locally (and follows the Branch example module structure where applicable)
- [ ] Request validation (Zod) and RBAC (`requireRole`) are in place
- [ ] Tenant isolation applied (`organizationId` from verified token, never from request body/query)
- [ ] `audit.log(...)` and `notify(...)` called for relevant actions
- [ ] At least one test added/updated for the main logic
- [ ] UI includes loading, empty, and error states (if applicable)
- [ ] Verified CI passes (lint, test, build)

## Screenshots / evidence

<!-- Paste screenshots for UI changes or sample API output for backend changes. -->

## Notes for reviewers

<!-- Highlight anything reviewers should pay special attention to, or follow-ups. -->
