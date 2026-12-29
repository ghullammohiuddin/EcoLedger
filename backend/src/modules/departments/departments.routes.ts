import { Router } from 'express';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '../../middleware/validate';
import { Role } from '../auth/auth.jwt';
import { requireAuth, requireRole, requireTenant } from '../auth/auth.middleware';
import * as departmentsController from './departments.controller';
import {
  createDepartmentSchema,
  departmentIdParamSchema,
  listDepartmentsQuerySchema,
  updateDepartmentSchema,
} from './departments.schema';

export const departmentsRouter = Router();

departmentsRouter.use(requireAuth, requireTenant);

const VIEW_ROLES = [
  Role.ORG_ADMIN,
  Role.SUSTAINABILITY_MANAGER,
  Role.DEPT_MANAGER,
  Role.AUDITOR,
];

departmentsRouter.get(
  '/',
  requireRole(...VIEW_ROLES),
  validateQuery(listDepartmentsQuerySchema),
  departmentsController.list
);

departmentsRouter.get(
  '/:id',
  requireRole(...VIEW_ROLES),
  validateParams(departmentIdParamSchema),
  departmentsController.getOne
);

departmentsRouter.post(
  '/',
  requireRole(Role.ORG_ADMIN),
  validateBody(createDepartmentSchema),
  departmentsController.create
);

departmentsRouter.patch(
  '/:id',
  requireRole(Role.ORG_ADMIN),
  validateParams(departmentIdParamSchema),
  validateBody(updateDepartmentSchema),
  departmentsController.update
);

departmentsRouter.delete(
  '/:id',
  requireRole(Role.ORG_ADMIN),
  validateParams(departmentIdParamSchema),
  departmentsController.remove
);

export default departmentsRouter;
