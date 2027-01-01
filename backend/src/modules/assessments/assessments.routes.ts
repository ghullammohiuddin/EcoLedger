import { Router } from 'express';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '../../middleware/validate';
import { Role } from '../auth/auth.jwt';
import { requireAuth, requireRole, requireTenant } from '../auth/auth.middleware';
import * as assessmentsController from './assessments.controller';
import {
  assessmentIdParamSchema,
  createAssessmentSchema,
  listAssessmentsQuerySchema,
  updateAssessmentSchema,
} from './assessments.schema';

export const assessmentsRouter = Router();

// All assessment routes require authentication and tenant scoping from
// the verified token.
assessmentsRouter.use(requireAuth, requireTenant);

// Suppliers and viewers (auditors, org admins, platform admins, sustainability
// managers) may list; only suppliers create/update/submit their own.
const VIEW_ROLES = [
  Role.SUPPLIER,
  Role.SUSTAINABILITY_MANAGER,
  Role.AUDITOR,
  Role.ORG_ADMIN,
  Role.PLATFORM_ADMIN,
];

const OWNER_ROLES = [Role.SUPPLIER];
const REVIEW_ROLES = [Role.SUSTAINABILITY_MANAGER, Role.ORG_ADMIN, Role.PLATFORM_ADMIN];

assessmentsRouter.get(
  '/',
  requireRole(...VIEW_ROLES),
  validateQuery(listAssessmentsQuerySchema),
  assessmentsController.list
);

assessmentsRouter.post(
  '/',
  requireRole(...OWNER_ROLES),
  validateBody(createAssessmentSchema),
  assessmentsController.create
);

assessmentsRouter.patch(
  '/:id',
  requireRole(...OWNER_ROLES),
  validateParams(assessmentIdParamSchema),
  validateBody(updateAssessmentSchema),
  assessmentsController.update
);

assessmentsRouter.post(
  '/:id/submit',
  requireRole(...OWNER_ROLES),
  validateParams(assessmentIdParamSchema),
  assessmentsController.submit
);

assessmentsRouter.post(
  '/:id/review',
  requireRole(...REVIEW_ROLES),
  validateParams(assessmentIdParamSchema),
  assessmentsController.review
);

export default assessmentsRouter;
