import { Router } from 'express';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '../../middleware/validate';
import { Role } from '../auth/auth.jwt';
import { requireAuth, requireRole, requireTenant } from '../auth/auth.middleware';
import * as branchesController from './branches.controller';
import {
  branchIdParamSchema,
  createBranchSchema,
  listBranchesQuerySchema,
  updateBranchSchema,
} from './branches.schema';

export const branchesRouter = Router();

// All branch routes require authentication and tenant scoping from the verified token.
branchesRouter.use(requireAuth, requireTenant);

const VIEW_ROLES = [
  Role.ORG_ADMIN,
  Role.SUSTAINABILITY_MANAGER,
  Role.DEPT_MANAGER,
  Role.AUDITOR,
];

branchesRouter.get(
  '/',
  requireRole(...VIEW_ROLES),
  validateQuery(listBranchesQuerySchema),
  branchesController.list
);

branchesRouter.get(
  '/:id',
  requireRole(...VIEW_ROLES),
  validateParams(branchIdParamSchema),
  branchesController.getOne
);

branchesRouter.post(
  '/',
  requireRole(Role.ORG_ADMIN),
  validateBody(createBranchSchema),
  branchesController.create
);

branchesRouter.patch(
  '/:id',
  requireRole(Role.ORG_ADMIN),
  validateParams(branchIdParamSchema),
  validateBody(updateBranchSchema),
  branchesController.update
);

branchesRouter.delete(
  '/:id',
  requireRole(Role.ORG_ADMIN),
  validateParams(branchIdParamSchema),
  branchesController.remove
);

export default branchesRouter;
