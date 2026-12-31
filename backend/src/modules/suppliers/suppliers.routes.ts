import { Router } from 'express';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '../../middleware/validate';
import { Role } from '../auth/auth.jwt';
import { requireAuth, requireRole, requireTenant } from '../auth/auth.middleware';
import * as suppliersController from './suppliers.controller';
import {
  createSupplierSchema,
  listSuppliersQuerySchema,
  supplierIdParamSchema,
  updateSupplierSchema,
} from './suppliers.schema';

export const suppliersRouter = Router();

// All supplier routes require authentication and tenant scoping from the verified token.
suppliersRouter.use(requireAuth, requireTenant);

const VIEW_ROLES = [
  Role.ORG_ADMIN,
  Role.SUSTAINABILITY_MANAGER,
  Role.AUDITOR,
  Role.PLATFORM_ADMIN,
];

const MANAGE_ROLES = [Role.ORG_ADMIN, Role.PLATFORM_ADMIN];

suppliersRouter.get(
  '/',
  requireRole(...VIEW_ROLES),
  validateQuery(listSuppliersQuerySchema),
  suppliersController.list
);

suppliersRouter.get(
  '/:id',
  requireRole(...VIEW_ROLES),
  validateParams(supplierIdParamSchema),
  suppliersController.getOne
);

suppliersRouter.post(
  '/',
  requireRole(...MANAGE_ROLES),
  validateBody(createSupplierSchema),
  suppliersController.create
);

suppliersRouter.patch(
  '/:id',
  requireRole(...MANAGE_ROLES),
  validateParams(supplierIdParamSchema),
  validateBody(updateSupplierSchema),
  suppliersController.update
);

suppliersRouter.delete(
  '/:id',
  requireRole(...MANAGE_ROLES),
  validateParams(supplierIdParamSchema),
  suppliersController.remove
);

export default suppliersRouter;
