import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../lib/app-error';
import { auditLog } from '../../lib/audit';
import { sendSuccess } from '../../lib/response';
import { EvidenceFile } from './evidence.service';
import { ListEvidenceQuery } from './evidence.schema';
import { Role } from '../auth/auth.jwt';
import * as evidenceService from './evidence.service';

interface ScopedUser {
  organizationId: string;
  userId: string;
  role: Role;
}

function getScopedUser(req: Request): ScopedUser {
  const organizationId = req.user?.organizationId;
  const userId = req.user?.id;
  const role = req.user?.role;
  if (!organizationId || !userId || !role) {
    throw new AppError(
      'RBAC_TENANT_ISOLATION',
      'Tenant isolation: organizationId required from token',
      403
    );
  }
  return { organizationId, userId, role };
}

export async function upload(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { organizationId, userId } = getScopedUser(req);
    const consumptionRecordId = req.params.id;
    const file = (req as Request & { file?: EvidenceFile }).file;
    if (!file) {
      throw new AppError('FILE_REQUIRED', 'No file provided', 400);
    }
    const evidence = await evidenceService.uploadEvidence(
      organizationId,
      userId,
      consumptionRecordId,
      file
    );
    await auditLog({
      userId,
      organizationId,
      action: 'CREATE',
      entity: 'Evidence',
      entityId: evidence.id,
      meta: { consumptionRecordId, fileName: evidence.fileName },
    });
    sendSuccess(res, evidence, 201);
  } catch (error) {
    next(error);
  }
}

export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { organizationId } = getScopedUser(req);
    const query = req.query as unknown as ListEvidenceQuery;
    const { items, meta } = await evidenceService.listEvidence(
      organizationId,
      req.params.id,
      query
    );
    sendSuccess(res, items, 200, meta);
  } catch (error) {
    next(error);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { organizationId, userId, role } = getScopedUser(req);
    const evidenceId = req.params.evidenceId;
    await evidenceService.removeEvidence(organizationId, userId, role, evidenceId);
    await auditLog({
      userId,
      organizationId,
      action: 'DELETE',
      entity: 'Evidence',
      entityId: evidenceId,
    });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
