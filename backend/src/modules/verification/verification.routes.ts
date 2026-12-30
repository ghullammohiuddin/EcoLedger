import { Router } from 'express';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '../../middleware/validate';
import { Role } from '../auth/auth.jwt';
import { requireAuth, requireRole, requireTenant } from '../auth/auth.middleware';
import * as verificationController from './verification.controller';
import {
  consumptionRecordIdParamSchema,
  listQueueQuerySchema,
  verifyRecordSchema,
} from './verification.schema';

export const verificationRouter = Router();

// All verification routes require authentication and tenant scoping from the verified token.
verificationRouter.use(requireAuth, requireTenant);

const QUEUE_VIEW_ROLES = [
  Role.AUDITOR,
  Role.ORG_ADMIN,
  Role.SUSTAINABILITY_MANAGER,
];

const HISTORY_VIEW_ROLES = [
  Role.AUDITOR,
  Role.ORG_ADMIN,
  Role.SUSTAINABILITY_MANAGER,
  Role.DEPT_MANAGER,
];

verificationRouter.get(
  '/queue',
  requireRole(...QUEUE_VIEW_ROLES),
  validateQuery(listQueueQuerySchema),
  verificationController.queue
);

verificationRouter.post(
  '/:consumptionRecordId',
  requireRole(Role.AUDITOR),
  validateParams(consumptionRecordIdParamSchema),
  validateBody(verifyRecordSchema),
  verificationController.verify
);

verificationRouter.get(
  '/:consumptionRecordId/history',
  requireRole(...HISTORY_VIEW_ROLES),
  validateParams(consumptionRecordIdParamSchema),
  verificationController.history
);

export default verificationRouter;
