import { Router } from 'express';
import { validateParams } from '../../middleware/validate';
import { requireAuth, requireTenant } from '../auth/auth.middleware';
import * as notificationsController from './notifications.controller';
import { notificationIdParamSchema } from './notifications.schema';

export const notificationsRouter = Router();

// All notification routes require authentication and tenant scoping from the verified token.
notificationsRouter.use(requireAuth, requireTenant);

notificationsRouter.get(
  '/',
  notificationsController.list
);

notificationsRouter.patch(
  '/:id/read',
  validateParams(notificationIdParamSchema),
  notificationsController.markAsRead
);

export default notificationsRouter;
