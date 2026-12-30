import { Router } from 'express';
import { makeRateLimiter } from '../../middleware/rate-limit';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '../../middleware/validate';
import { Role } from '../auth/auth.jwt';
import { requireAuth, requireRole } from '../auth/auth.middleware';
import * as inquiriesController from './inquiries.controller';
import {
  createInquirySchema,
  inquiryIdParamSchema,
  listInquiriesQuerySchema,
} from './inquiries.schema';

export const inquiriesRouter = Router();

// Dedicated limiter for public inquiry submissions: 10 requests per 15 minutes per IP.
const inquiryLimiter = makeRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many inquiries submitted, please try again later',
});

// Public endpoint: submit a contact message, business inquiry, or sustainability assessment.
inquiriesRouter.post(
  '/',
  inquiryLimiter,
  validateBody(createInquirySchema),
  inquiriesController.create
);

// Platform Admin only: review submitted inquiries.
inquiriesRouter.get(
  '/',
  requireAuth,
  requireRole(Role.PLATFORM_ADMIN),
  validateQuery(listInquiriesQuerySchema),
  inquiriesController.list
);

inquiriesRouter.get(
  '/:id',
  requireAuth,
  requireRole(Role.PLATFORM_ADMIN),
  validateParams(inquiryIdParamSchema),
  inquiriesController.getOne
);

export default inquiriesRouter;
