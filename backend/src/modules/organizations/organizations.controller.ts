import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../lib/app-error';
import { sendSuccess } from '../../lib/response';
import { auditLog } from '../../lib/audit';
import * as organizationsService from './organizations.service';
import { ListOrganizationsQuery, UpdateOrganizationInput } from './organizations.schema';

function getScopedOrganizationId(req: Request): string | undefined {
  return req.user?.organizationId;
}

function getCallerRole(req: Request): string {
  if (!req.user?.role) {
    throw new AppError('AUTH_REQUIRED', 'Authentication required', 401);
  }
  return req.user.role;
}

export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const organizationId = getScopedOrganizationId(req);
    const callerRole = getCallerRole(req);
    const query = req.query as unknown as ListOrganizationsQuery;
    const { items, meta } = await organizationsService.listOrganizations(organizationId, callerRole, query);
    sendSuccess(res, items, 200, meta);
  } catch (error) {
    next(error);
  }
}

export async function getOne(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const organizationId = getScopedOrganizationId(req);
    const callerRole = getCallerRole(req);
    const org = await organizationsService.getOrganizationById(organizationId, callerRole, req.params.id);
    sendSuccess(res, org, 200);
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const organizationId = getScopedOrganizationId(req);
    const callerRole = getCallerRole(req);
    const org = await organizationsService.updateOrganization(
      organizationId,
      callerRole,
      req.params.id,
      req.body as UpdateOrganizationInput
    );
    await auditLog({
      userId: req.user?.id,
      organizationId: org.id,
      action: 'UPDATE',
      entity: 'Organization',
      entityId: org.id,
      meta: { name: org.name, industry: org.industry },
    });
    sendSuccess(res, org, 200);
  } catch (error) {
    next(error);
  }
}

export async function deactivate(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const organizationId = getScopedOrganizationId(req);
    const callerRole = getCallerRole(req);
    await organizationsService.deactivateOrganization(organizationId, callerRole, req.params.id);
    await auditLog({
      userId: req.user?.id,
      organizationId,
      action: 'SUSPEND',
      entity: 'Organization',
      entityId: req.params.id,
    });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
