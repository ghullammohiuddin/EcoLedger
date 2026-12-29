import { Router } from 'express';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '../../middleware/validate';
import { Role } from '../auth/auth.jwt';
import { requireAuth, requireRole } from '../auth/auth.middleware';
import * as emissionFactorsController from './emission-factors.controller';
import {
  createEmissionFactorSchema,
  emissionFactorIdParamSchema,
  listEmissionFactorsQuerySchema,
  updateEmissionFactorSchema,
} from './emission-factors.schema';

export const emissionFactorsRouter = Router();

emissionFactorsRouter.use(requireAuth);

const VIEW_ROLES = [
  Role.PLATFORM_ADMIN,
  Role.ORG_ADMIN,
  Role.SUSTAINABILITY_MANAGER,
  Role.DEPT_MANAGER,
  Role.AUDITOR,
];

const MANAGE_ROLES = [
  Role.PLATFORM_ADMIN,
  Role.ORG_ADMIN,
  Role.SUSTAINABILITY_MANAGER,
];

emissionFactorsRouter.get(
  '/',
  requireRole(...VIEW_ROLES),
  validateQuery(listEmissionFactorsQuerySchema),
  emissionFactorsController.list
);

emissionFactorsRouter.get(
  '/:id',
  requireRole(...VIEW_ROLES),
  validateParams(emissionFactorIdParamSchema),
  emissionFactorsController.getOne
);

emissionFactorsRouter.post(
  '/',
  requireRole(...MANAGE_ROLES),
  validateBody(createEmissionFactorSchema),
  emissionFactorsController.create
);

emissionFactorsRouter.patch(
  '/:id',
  requireRole(...MANAGE_ROLES),
  validateParams(emissionFactorIdParamSchema),
  validateBody(updateEmissionFactorSchema),
  emissionFactorsController.update
);

emissionFactorsRouter.delete(
  '/:id',
  requireRole(...MANAGE_ROLES),
  validateParams(emissionFactorIdParamSchema),
  emissionFactorsController.remove
);

export default emissionFactorsRouter;
