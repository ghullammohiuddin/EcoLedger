import { Router } from 'express';
import { validateParams, validateQuery } from '../../middleware/validate';
import * as reportsController from './reports.controller';
import { listPublicReportsQuerySchema, reportIdParamSchema } from './reports.schema';

export const publicReportsRouter = Router();

// Public, unauthenticated endpoints exposing only reports with isPublic = true.
publicReportsRouter.get(
  '/',
  validateQuery(listPublicReportsQuerySchema),
  reportsController.listPublic
);

publicReportsRouter.get(
  '/:id',
  validateParams(reportIdParamSchema),
  reportsController.getOnePublic
);

export default publicReportsRouter;
