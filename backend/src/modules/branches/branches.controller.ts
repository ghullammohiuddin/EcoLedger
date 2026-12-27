import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../lib/app-error';
import { sendSuccess } from '../../lib/response';
import { auditLog } from '../../lib/audit';
import {
  CreateBranchInput,
  ListBranchesQuery,
  UpdateBranchInput,
} from './branches.schema';
import * as branchesService from './branches.service';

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
    const query = req.query as unknown as ListBranchesQuery;
    const { items, meta } = await branchesService.listBranches(organizationId, query);
    sendSuccess(res, items, 200, meta);
  } catch (error) {
    next(error);
  }
}

export async function getOne(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const organizationId = getScopedOrganizationId(req);
    const branch = await branchesService.getBranchById(organizationId, req.params.id);
    sendSuccess(res, branch, 200);
  } catch (error) {
    next(error);
  }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const organizationId = getScopedOrganizationId(req);
    const branch = await branchesService.createBranch(
      organizationId,
      req.body as CreateBranchInput
    );
    await auditLog({
      userId: req.user?.id,
      organizationId,
      action: 'CREATE',
      entity: 'Branch',
      entityId: branch.id,
      meta: { name: branch.name },
    });
    sendSuccess(res, branch, 201);
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const organizationId = getScopedOrganizationId(req);
    const branch = await branchesService.updateBranch(
      organizationId,
      req.params.id,
      req.body as UpdateBranchInput
    );
    await auditLog({
      userId: req.user?.id,
      organizationId,
      action: 'UPDATE',
      entity: 'Branch',
      entityId: branch.id,
      meta: { name: branch.name },
    });
    sendSuccess(res, branch, 200);
  } catch (error) {
    next(error);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const organizationId = getScopedOrganizationId(req);
    await branchesService.deleteBranch(organizationId, req.params.id);
    await auditLog({
      userId: req.user?.id,
      organizationId,
      action: 'DEACTIVATE',
      entity: 'Branch',
      entityId: req.params.id,
    });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
