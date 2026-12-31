import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../lib/app-error';
import { auditLog } from '../../lib/audit';
import { sendSuccess } from '../../lib/response';
import {
  CreateInviteInput,
  ListInvitesQuery,
} from './invites.schema';
import * as invitesService from './invites.service';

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
    const query = req.query as unknown as ListInvitesQuery;
    const { items, meta } = await invitesService.listInvites(
      organizationId,
      callerRole,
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
    const callerRole = getCallerRole(req);
    const invite = await invitesService.getInviteById(
      organizationId,
      callerRole,
      req.params.id
    );
    sendSuccess(res, invite, 200);
  } catch (error) {
    next(error);
  }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const organizationId = getScopedOrganizationId(req);
    if (!organizationId) {
      throw new AppError(
        'RBAC_TENANT_ISOLATION',
        'Tenant isolation: organizationId required from token',
        403
      );
    }
    const invite = await invitesService.createInvite(
      organizationId,
      req.body as CreateInviteInput
    );
    await auditLog({
      userId: req.user?.id,
      organizationId,
      action: 'CREATE',
      entity: 'Invite',
      entityId: invite.id,
      meta: { email: invite.email },
    });
    sendSuccess(res, invite, 201);
  } catch (error) {
    next(error);
  }
}

export async function consume(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const invite = await invitesService.consumeInvite(req.params.id);
    await auditLog({
      userId: req.user?.id,
      organizationId: invite.organizationId,
      action: 'CONSUME',
      entity: 'Invite',
      entityId: invite.id,
    });
    sendSuccess(res, invite, 200);
  } catch (error) {
    next(error);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const organizationId = getScopedOrganizationId(req);
    const callerRole = getCallerRole(req);
    await invitesService.deleteInvite(organizationId, callerRole, req.params.id);
    await auditLog({
      userId: req.user?.id,
      organizationId,
      action: 'DELETE',
      entity: 'Invite',
      entityId: req.params.id,
    });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
