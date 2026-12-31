import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../lib/app-error';
import { auditLog } from '../../lib/audit';
import { sendSuccess } from '../../lib/response';
import {
  CreateTargetInput,
  ListTargetsQuery,
  UpdateTargetInput,
} from './targets.schema';
import * as targetsService from './targets.service';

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
    const query = req.query as unknown as ListTargetsQuery;
    const { items, meta } = await targetsService.listTargets(organizationId, query);
    sendSuccess(res, items, 200, meta);
  } catch (error) {
    next(error);
  }
}

export async function getOne(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const organizationId = getScopedOrganizationId(req);
    const target = await targetsService.getTargetById(organizationId, req.params.id);
    sendSuccess(res, target, 200);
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
    const input = req.body as CreateTargetInput;
    const target = await targetsService.createTarget(organizationId, input);
    await auditLog({
      userId,
      organizationId,
      action: 'CREATE',
      entity: 'Target',
      entityId: target.id,
      meta: { metric: target.metric },
    });
    sendSuccess(res, target, 201);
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
    const input = req.body as UpdateTargetInput;
    const target = await targetsService.updateTarget(
      organizationId,
      req.params.id,
      input
    );
    await auditLog({
      userId,
      organizationId,
      action: 'UPDATE',
      entity: 'Target',
      entityId: target.id,
      meta: input,
    });
    sendSuccess(res, target, 200);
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
    await targetsService.deleteTarget(organizationId, req.params.id);
    await auditLog({
      userId,
      organizationId,
      action: 'DELETE',
      entity: 'Target',
      entityId: req.params.id,
    });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function progress(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const organizationId = getScopedOrganizationId(req);
    const result = await targetsService.getTargetProgress(
      organizationId,
      req.params.id
    );
    sendSuccess(res, result, 200);
  } catch (error) {
    next(error);
  }
}
