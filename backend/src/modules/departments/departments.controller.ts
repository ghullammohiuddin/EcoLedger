import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../lib/app-error';
import { auditLog } from '../../lib/audit';
import { sendSuccess } from '../../lib/response';
import {
  CreateDepartmentInput,
  ListDepartmentsQuery,
  UpdateDepartmentInput,
} from './departments.schema';
import * as departmentsService from './departments.service';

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
    const query = req.query as unknown as ListDepartmentsQuery;
    const { items, meta } = await departmentsService.listDepartments(organizationId, query);
    sendSuccess(res, items, 200, meta);
  } catch (error) {
    next(error);
  }
}

export async function getOne(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const organizationId = getScopedOrganizationId(req);
    const department = await departmentsService.getDepartmentById(organizationId, req.params.id);
    sendSuccess(res, department, 200);
  } catch (error) {
    next(error);
  }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const organizationId = getScopedOrganizationId(req);
    const department = await departmentsService.createDepartment(
      organizationId,
      req.body as CreateDepartmentInput
    );
    await auditLog({
      userId: req.user?.id,
      organizationId,
      action: 'CREATE',
      entity: 'Department',
      entityId: department.id,
      meta: { name: department.name, branchId: department.branchId },
    });
    sendSuccess(res, department, 201);
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const organizationId = getScopedOrganizationId(req);
    const department = await departmentsService.updateDepartment(
      organizationId,
      req.params.id,
      req.body as UpdateDepartmentInput
    );
    await auditLog({
      userId: req.user?.id,
      organizationId,
      action: 'UPDATE',
      entity: 'Department',
      entityId: department.id,
      meta: { name: department.name, branchId: department.branchId },
    });
    sendSuccess(res, department, 200);
  } catch (error) {
    next(error);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const organizationId = getScopedOrganizationId(req);
    await departmentsService.deleteDepartment(organizationId, req.params.id);
    await auditLog({
      userId: req.user?.id,
      organizationId,
      action: 'DELETE',
      entity: 'Department',
      entityId: req.params.id,
    });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
