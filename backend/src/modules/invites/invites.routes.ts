import { Router } from 'express';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '../../middleware/validate';
import { Role } from '../auth/auth.jwt';
import { requireAuth, requireRole, requireTenant } from '../auth/auth.middleware';
import * as invitesController from './invites.controller';
import {
  createInviteSchema,
  inviteIdParamSchema,
  listInvitesQuerySchema,
} from './invites.schema';

export const invitesRouter = Router();

// All invite routes require authentication and tenant scoping from the verified token.
invitesRouter.use(requireAuth, requireTenant);

const VIEW_ROLES = [
  Role.ORG_ADMIN,
  Role.SUSTAINABILITY_MANAGER,
  Role.DEPT_MANAGER,
  Role.AUDITOR,
  Role.PLATFORM_ADMIN,
];

const WRITE_ROLES = [Role.ORG_ADMIN, Role.PLATFORM_ADMIN];

invitesRouter.get(
  '/',
  requireRole(...VIEW_ROLES),
  validateQuery(listInvitesQuerySchema),
  invitesController.list
);

invitesRouter.get(
  '/:id',
  requireRole(...VIEW_ROLES),
  validateParams(inviteIdParamSchema),
  invitesController.getOne
);

invitesRouter.post(
  '/',
  requireRole(...WRITE_ROLES),
  validateBody(createInviteSchema),
  invitesController.create
);

// Consuming an invite (accepting an invitation) does not require org-scoped write
// because any holder of the invite link can consume it. The service still checks
// expiry and consumed status.
invitesRouter.patch(
  '/:id/consume',
  requireRole(...VIEW_ROLES),
  validateParams(inviteIdParamSchema),
  invitesController.consume
);

invitesRouter.delete(
  '/:id',
  requireRole(...WRITE_ROLES),
  validateParams(inviteIdParamSchema),
  invitesController.remove
);

export default invitesRouter;
