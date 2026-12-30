import { NotificationType, VerificationDecision } from '@prisma/client';
import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../lib/app-error';
import { auditLog } from '../../lib/audit';
import { notify } from '../../lib/notify';
import { sendSuccess } from '../../lib/response';
import { ListQueueQuery, VerifyRecordInput } from './verification.schema';
import * as verificationService from './verification.service';

function getScopedContext(req: Request): { organizationId: string; userId: string } {
  const organizationId = req.user?.organizationId;
  const userId = req.user?.id;
  if (!organizationId || !userId) {
    throw new AppError(
      'RBAC_TENANT_ISOLATION',
      'Tenant isolation: organizationId required from token',
      403
    );
  }
  return { organizationId, userId };
}

export async function queue(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { organizationId } = getScopedContext(req);
    const query = req.query as unknown as ListQueueQuery;
    const { items, meta } = await verificationService.listVerificationQueue(organizationId, query);
    sendSuccess(res, items, 200, meta);
  } catch (error) {
    next(error);
  }
}

export async function verify(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { organizationId, userId } = getScopedContext(req);
    const input = req.body as VerifyRecordInput;
    const { consumptionRecordId } = req.params;

    const result = await verificationService.verifyConsumptionRecord(
      organizationId,
      userId,
      consumptionRecordId,
      input
    );

    const isApproved = input.decision === VerificationDecision.APPROVED;

    await auditLog({
      userId,
      organizationId,
      action: isApproved ? 'APPROVE' : 'REJECT',
      entity: 'ConsumptionRecord',
      entityId: consumptionRecordId,
      meta: {
        decision: input.decision,
        verificationId: result.verification.id,
        ...(input.comment ? { comment: input.comment } : {}),
      },
    });

    await notify({
      userId: result.record.enteredById,
      type: isApproved
        ? NotificationType.CONSUMPTION_VERIFIED
        : NotificationType.CONSUMPTION_REJECTED,
      message: isApproved
        ? `Your ${result.record.resourceType} consumption record has been verified.`
        : `Your ${result.record.resourceType} consumption record was rejected: ${input.comment}`,
      meta: {
        consumptionRecordId,
        verificationId: result.verification.id,
        decision: input.decision,
      },
    });

    sendSuccess(res, result, 201);
  } catch (error) {
    next(error);
  }
}

export async function history(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { organizationId } = getScopedContext(req);
    const items = await verificationService.getVerificationHistory(
      organizationId,
      req.params.consumptionRecordId
    );
    sendSuccess(res, items, 200);
  } catch (error) {
    next(error);
  }
}
