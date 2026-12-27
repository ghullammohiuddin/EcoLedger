import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../lib/app-error';
import { sendSuccess } from '../../lib/response';
import * as auditService from './audit.service';
import type { ListAuditLogsQuery } from './audit.schema';

function getScopedOrganizationId(req: Request): string | null {
  // Platform Admin is the only cross-tenant role.
  if (req.user?.role === 'PLATFORM_ADMIN') {
    return null;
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

export async function list(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const organizationId = getScopedOrganizationId(req);
    const query = req.query as unknown as ListAuditLogsQuery;
    const logs = await auditService.listAuditLogs(organizationId, query);
    sendSuccess(res, logs, 200);
  } catch (error) {
    next(error);
  }
}
