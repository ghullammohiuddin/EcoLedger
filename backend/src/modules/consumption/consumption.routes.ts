import { Router } from 'express';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '../../middleware/validate';
import { Role } from '../auth/auth.jwt';
import { requireAuth, requireRole, requireTenant } from '../auth/auth.middleware';
import * as consumptionController from './consumption.controller';
import {
  consumptionIdParamSchema,
  createConsumptionSchema,
  listConsumptionQuerySchema,
  updateConsumptionSchema,
} from './consumption.schema';

export const consumptionRouter = Router();

consumptionRouter.use(requireAuth, requireTenant);

const VIEW_ROLES = [
  Role.ORG_ADMIN,
  Role.SUSTAINABILITY_MANAGER,
  Role.DEPT_MANAGER,
  Role.AUDITOR,
];

const WRITE_ROLES = [
  Role.DEPT_MANAGER,
  Role.SUSTAINABILITY_MANAGER,
  Role.ORG_ADMIN,
];

consumptionRouter.get(
  '/',
  requireRole(...VIEW_ROLES),
  validateQuery(listConsumptionQuerySchema),
  consumptionController.list
);

consumptionRouter.get(
  '/:id',
  requireRole(...VIEW_ROLES),
  validateParams(consumptionIdParamSchema),
  consumptionController.getOne
);

consumptionRouter.post(
  '/',
  requireRole(...WRITE_ROLES),
  validateBody(createConsumptionSchema),
  consumptionController.create
);

consumptionRouter.patch(
  '/:id',
  requireRole(...WRITE_ROLES),
  validateParams(consumptionIdParamSchema),
  validateBody(updateConsumptionSchema),
  consumptionController.update
);

consumptionRouter.post(
  '/:id/submit',
  requireRole(...WRITE_ROLES),
  validateParams(consumptionIdParamSchema),
  consumptionController.submit
);

export default consumptionRouter;
