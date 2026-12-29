import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../lib/app-error';
import { auditLog } from '../../lib/audit';
import { sendSuccess } from '../../lib/response';
import { Role } from '../auth/auth.jwt';
import {
  CreateEmissionFactorInput,
  ListEmissionFactorsQuery,
  UpdateEmissionFactorInput,
} from './emission-factors.schema';
import * as emissionFactorsService from './emission-factors.service';

function getScopedOrganizationId(req: Request): string | null {
  if (req.user?.role === Role.PLATFORM_ADMIN) {
    return null; // manages global defaults
  }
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
    const query = req.query as unknown as ListEmissionFactorsQuery;
    const { items, meta } = await emissionFactorsService.listEmissionFactors(
      organizationId,
      query
    );
    sendSuccess(res, items, 200, meta);
  } catch (error) {
    next(error);
  }
}

export async function getOne(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const organizationId = getScopedOrganizationId(req);
    const factor = await emissionFactorsService.getEmissionFactorById(
      organizationId,
      req.params.id
    );
    sendSuccess(res, factor, 200);
  } catch (error) {
    next(error);
  }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const organizationId = getScopedOrganizationId(req);
    const factor = await emissionFactorsService.createEmissionFactor(
      organizationId,
      req.body as CreateEmissionFactorInput
    );
    await auditLog({
      userId: req.user?.id,
      organizationId: organizationId ?? undefined,
      action: 'CREATE',
      entity: 'EmissionFactor',
      entityId: factor.id,
      meta: {
        resourceType: factor.resourceType,
        unit: factor.unit,
        scope: factor.scope,
        sourceLabel: factor.sourceLabel,
      },
    });
    sendSuccess(res, factor, 201);
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const organizationId = getScopedOrganizationId(req);
    const factor = await emissionFactorsService.updateEmissionFactor(
      organizationId,
      req.params.id,
      req.body as UpdateEmissionFactorInput
    );
    await auditLog({
      userId: req.user?.id,
      organizationId: organizationId ?? undefined,
      action: 'UPDATE',
      entity: 'EmissionFactor',
      entityId: factor.id,
      meta: {
        resourceType: factor.resourceType,
        unit: factor.unit,
        sourceLabel: factor.sourceLabel,
      },
    });
    sendSuccess(res, factor, 200);
  } catch (error) {
    next(error);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const organizationId = getScopedOrganizationId(req);
    await emissionFactorsService.deleteEmissionFactor(organizationId, req.params.id);
    await auditLog({
      userId: req.user?.id,
      organizationId: organizationId ?? undefined,
      action: 'DELETE',
      entity: 'EmissionFactor',
      entityId: req.params.id,
    });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
