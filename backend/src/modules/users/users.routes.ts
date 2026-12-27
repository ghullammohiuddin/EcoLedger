import { Router } from 'express';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '../../middleware/validate';
import { Role } from '../auth/auth.jwt';
import { requireAuth, requireRole, requireTenant } from '../auth/auth.middleware';
import * as usersController from './users.controller';
import {
  listUsersQuerySchema,
  userIdParamSchema,
  updateUserSchema,
} from './users.schema';

export const usersRouter = Router();

// All user routes require authentication and tenant scoping from the verified token.
usersRouter.use(requireAuth, requireTenant);

const VIEW_ROLES = [
  Role.ORG_ADMIN,
  Role.SUSTAINABILITY_MANAGER,
  Role.DEPT_MANAGER,
  Role.AUDITOR,
  Role.PLATFORM_ADMIN,
];

const WRITE_ROLES = [Role.ORG_ADMIN, Role.PLATFORM_ADMIN];

usersRouter.get(
  '/',
  requireRole(...VIEW_ROLES),
  validateQuery(listUsersQuerySchema),
  usersController.list
);

usersRouter.get(
  '/:id',
  requireRole(...VIEW_ROLES),
  validateParams(userIdParamSchema),
  usersController.getOne
);

usersRouter.patch(
  '/:id',
  requireRole(...WRITE_ROLES),
  validateParams(userIdParamSchema),
  validateBody(updateUserSchema),
  usersController.update
);

usersRouter.delete(
  '/:id',
  requireRole(...WRITE_ROLES),
  validateParams(userIdParamSchema),
  usersController.deactivate
);

export default usersRouter;
