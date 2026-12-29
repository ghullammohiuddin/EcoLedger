import { Router } from 'express';
import { validateBody, validateQuery } from '../../middleware/validate';
import { Role } from '../auth/auth.jwt';
import { requireAuth, requireRole, requireTenant } from '../auth/auth.middleware';
import * as emissionsController from './emissions.controller';
import {
  calculatePreviewSchema,
  emissionsSummaryQuerySchema,
} from './emissions.schema';

export const emissionsRouter = Router();

emissionsRouter.use(requireAuth, requireTenant);

const VIEW_ROLES = [
  Role.ORG_ADMIN,
  Role.SUSTAINABILITY_MANAGER,
  Role.DEPT_MANAGER,
  Role.AUDITOR,
];

emissionsRouter.post(
  '/calculate',
  requireRole(...VIEW_ROLES),
  validateBody(calculatePreviewSchema),
  emissionsController.calculate
);

emissionsRouter.get(
  '/summary',
  requireRole(...VIEW_ROLES),
  validateQuery(emissionsSummaryQuerySchema),
  emissionsController.summary
);

export default emissionsRouter;
