import { Router } from 'express';
import { validateQuery } from '../../middleware/validate';
import { requireAuth, requireTenant } from '../auth/auth.middleware';
import * as auditController from './audit.controller';
import { listAuditLogsQuerySchema } from './audit.schema';

export const auditRouter = Router();

// All audit-log routes require authentication and tenant scoping from the verified token.
auditRouter.use(requireAuth, requireTenant);

auditRouter.get(
  '/',
  validateQuery(listAuditLogsQuerySchema),
  auditController.list
);

export default auditRouter;
