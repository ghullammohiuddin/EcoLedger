import { Router } from 'express';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '../../middleware/validate';
import { Role } from '../auth/auth.jwt';
import { requireAuth, requireRole, requireTenant } from '../auth/auth.middleware';
import * as organizationsController from './organizations.controller';
import {
  listOrganizationsQuerySchema,
  organizationIdParamSchema,
  updateOrganizationSchema,
} from './organizations.schema';

export const organizationsRouter = Router();

// All organization routes require authentication.
organizationsRouter.use(requireAuth);

const VIEW_ROLES = [Role.PLATFORM_ADMIN, Role.ORG_ADMIN];

const WRITE_ROLES = [Role.PLATFORM_ADMIN, Role.ORG_ADMIN];

// Only Platform Admin can suspend an organization.
const SUSPEND_ROLES = [Role.PLATFORM_ADMIN];

organizationsRouter.get(
  '/',
  requireRole(...VIEW_ROLES),
  requireTenant,
  validateQuery(listOrganizationsQuerySchema),
  organizationsController.list
);

organizationsRouter.get(
  '/:id',
  requireRole(...VIEW_ROLES),
  requireTenant,
  validateParams(organizationIdParamSchema),
  organizationsController.getOne
);

organizationsRouter.patch(
  '/:id',
  requireRole(...WRITE_ROLES),
  requireTenant,
  validateParams(organizationIdParamSchema),
  validateBody(updateOrganizationSchema),
  organizationsController.update
);

organizationsRouter.delete(
  '/:id',
  requireRole(...SUSPEND_ROLES),
  requireTenant,
  validateParams(organizationIdParamSchema),
  organizationsController.deactivate
);

export default organizationsRouter;
