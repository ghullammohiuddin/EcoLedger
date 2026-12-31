import { Router } from 'express';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '../../middleware/validate';
import { Role } from '../auth/auth.jwt';
import { requireAuth, requireRole, requireTenant } from '../auth/auth.middleware';
import * as targetsController from './targets.controller';
import {
  createTargetSchema,
  listTargetsQuerySchema,
  targetIdParamSchema,
  updateTargetSchema,
} from './targets.schema';

export const targetsRouter = Router();

// All target routes require authentication and tenant scoping from the verified token.
targetsRouter.use(requireAuth, requireTenant);

const VIEW_ROLES = [
  Role.ORG_ADMIN,
  Role.SUSTAINABILITY_MANAGER,
  Role.DEPT_MANAGER,
  Role.AUDITOR,
];

const MANAGE_ROLES = [Role.SUSTAINABILITY_MANAGER];

targetsRouter.get(
  '/',
  requireRole(...VIEW_ROLES),
  validateQuery(listTargetsQuerySchema),
  targetsController.list
);

targetsRouter.post(
  '/',
  requireRole(...MANAGE_ROLES),
  validateBody(createTargetSchema),
  targetsController.create
);

targetsRouter.get(
  '/:id',
  requireRole(...VIEW_ROLES),
  validateParams(targetIdParamSchema),
  targetsController.getOne
);

targetsRouter.patch(
  '/:id',
  requireRole(...MANAGE_ROLES),
  validateParams(targetIdParamSchema),
  validateBody(updateTargetSchema),
  targetsController.update
);

targetsRouter.delete(
  '/:id',
  requireRole(...MANAGE_ROLES),
  validateParams(targetIdParamSchema),
  targetsController.remove
);

targetsRouter.get(
  '/:id/progress',
  requireRole(...VIEW_ROLES),
  validateParams(targetIdParamSchema),
  targetsController.progress
);

export default targetsRouter;
