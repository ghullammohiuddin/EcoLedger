import { Router } from 'express';
import { requireAuth, requireTenant } from '../auth/auth.middleware';
import * as templatesController from './assessment-templates.controller';

export const assessmentTemplatesRouter = Router();

// All assessment-template routes require authentication and tenant scoping
// from the verified token (templates themselves are global, but the routes
// still require a valid session).
assessmentTemplatesRouter.use(requireAuth, requireTenant);

assessmentTemplatesRouter.get(
  '/active',
  templatesController.listActive
);

export default assessmentTemplatesRouter;
