import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../lib/app-error';
import { sendSuccess } from '../../lib/response';
import { auditLog } from '../../lib/audit';
import * as usersService from './users.service';
import { ListUsersQuery, UpdateUserInput } from './users.schema';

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
    const query = req.query as unknown as ListUsersQuery;
    const { items, meta } = await usersService.listUsers(organizationId, callerRole, query);
    sendSuccess(res, items, 200, meta);
  } catch (error) {
    next(error);
  }
}

export async function getOne(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const organizationId = getScopedOrganizationId(req);
    const callerRole = getCallerRole(req);
    const user = await usersService.getUserById(organizationId, callerRole, req.params.id);
    sendSuccess(res, user, 200);
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const organizationId = getScopedOrganizationId(req);
    const callerRole = getCallerRole(req);
    const user = await usersService.updateUser(
      organizationId,
      callerRole,
      req.params.id,
      req.body as UpdateUserInput
    );
    await auditLog({
      userId: req.user?.id,
      organizationId,
      action: 'UPDATE',
      entity: 'User',
      entityId: user.id,
      meta: { name: user.name, role: user.role },
    });
    sendSuccess(res, user, 200);
  } catch (error) {
    next(error);
  }
}

export async function deactivate(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const organizationId = getScopedOrganizationId(req);
    const callerRole = getCallerRole(req);
    await usersService.deactivateUser(organizationId, callerRole, req.params.id);
    await auditLog({
      userId: req.user?.id,
      organizationId,
      action: 'DEACTIVATE',
      entity: 'User',
      entityId: req.params.id,
    });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
