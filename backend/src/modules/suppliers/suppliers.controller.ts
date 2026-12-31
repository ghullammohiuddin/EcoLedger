import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../lib/app-error';
import { auditLog } from '../../lib/audit';
import { sendSuccess } from '../../lib/response';
import {
  CreateSupplierInput,
  ListSuppliersQuery,
  UpdateSupplierInput,
} from './suppliers.schema';
import * as suppliersService from './suppliers.service';

function getScopedOrganizationId(req: Request): string {
  const organizationId = req.user?.organizationId;
  if (!organizationId) {
    throw new AppError(
      'RBAC_TENANT_ISOLATION',
      'Tenant isolation: organizationId required from token',
      403
    );
  }
  return organizationId;
}

export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const organizationId = getScopedOrganizationId(req);
    const query = req.query as unknown as ListSuppliersQuery;
    const { items, meta } = await suppliersService.listSuppliers(organizationId, query);
    sendSuccess(res, items, 200, meta);
  } catch (error) {
    next(error);
  }
}

export async function getOne(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const organizationId = getScopedOrganizationId(req);
    const supplier = await suppliersService.getSupplierById(organizationId, req.params.id);
    sendSuccess(res, supplier, 200);
  } catch (error) {
    next(error);
  }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const organizationId = getScopedOrganizationId(req);
    const userId = req.user?.id;
    if (!userId) {
      throw new AppError(
        'RBAC_TENANT_ISOLATION',
        'Tenant isolation: organizationId required from token',
        403
      );
    }
    const input = req.body as CreateSupplierInput;
    const supplier = await suppliersService.createSupplier(organizationId, input);
    await auditLog({
      userId,
      organizationId,
      action: 'CREATE',
      entity: 'Supplier',
      entityId: supplier.id,
      meta: { name: supplier.name },
    });
    sendSuccess(res, supplier, 201);
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const organizationId = getScopedOrganizationId(req);
    const userId = req.user?.id;
    if (!userId) {
      throw new AppError(
        'RBAC_TENANT_ISOLATION',
        'Tenant isolation: organizationId required from token',
        403
      );
    }
    const input = req.body as UpdateSupplierInput;
    const supplier = await suppliersService.updateSupplier(
      organizationId,
      req.params.id,
      input
    );
    await auditLog({
      userId,
      organizationId,
      action: 'UPDATE',
      entity: 'Supplier',
      entityId: supplier.id,
      meta: input,
    });
    sendSuccess(res, supplier, 200);
  } catch (error) {
    next(error);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const organizationId = getScopedOrganizationId(req);
    const userId = req.user?.id;
    if (!userId) {
      throw new AppError(
        'RBAC_TENANT_ISOLATION',
        'Tenant isolation: organizationId required from token',
        403
      );
    }
    await suppliersService.deleteSupplier(organizationId, req.params.id);
    await auditLog({
      userId,
      organizationId,
      action: 'DELETE',
      entity: 'Supplier',
      entityId: req.params.id,
    });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
