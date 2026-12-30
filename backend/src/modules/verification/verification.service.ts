import { ConsumptionStatus, VerificationDecision } from '@prisma/client';
import { AppError } from '../../lib/app-error';
import { prisma } from '../../lib/prisma';
import { ListQueueQuery, VerifyRecordInput } from './verification.schema';

/**
 * Lists SUBMITTED consumption records scoped to the caller's organizationId,
 * including attached evidence and summary metadata for the auditor queue.
 */
export async function listVerificationQueue(organizationId: string, query: ListQueueQuery) {
  const { page, limit } = query;
  const skip = (page - 1) * limit;

  const where = {
    organizationId,
    status: ConsumptionStatus.SUBMITTED,
  };

  const [items, total] = await Promise.all([
    prisma.consumptionRecord.findMany({
      where,
      include: {
        branch: { select: { id: true, name: true } },
        department: { select: { id: true, name: true } },
        enteredBy: { select: { id: true, name: true, email: true } },
        emissionRecord: { select: { id: true, kgCO2e: true, scope: true } },
        evidence: {
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            fileName: true,
            fileUrl: true,
            mimeType: true,
            sizeBytes: true,
            createdAt: true,
          },
        },
      },
      orderBy: { updatedAt: 'asc' },
      skip,
      take: limit,
    }),
    prisma.consumptionRecord.count({ where }),
  ]);

  return {
    items,
    meta: { page, limit, total },
  };
}

/**
 * Verifies (approves or rejects) a SUBMITTED consumption record.
 * Enforces: tenant scoping, SUBMITTED-only state transition, and no self-verification.
 */
export async function verifyConsumptionRecord(
  organizationId: string,
  auditorId: string,
  consumptionRecordId: string,
  input: VerifyRecordInput
) {
  const record = await prisma.consumptionRecord.findFirst({
    where: { id: consumptionRecordId, organizationId },
    select: {
      id: true,
      status: true,
      enteredById: true,
      resourceType: true,
    },
  });

  if (!record) {
    throw new AppError('NOT_FOUND', 'Consumption record not found', 404);
  }

  if (record.enteredById === auditorId) {
    throw new AppError(
      'SELF_VERIFICATION_FORBIDDEN',
      'You cannot verify a consumption record that you entered',
      403
    );
  }

  if (record.status !== ConsumptionStatus.SUBMITTED) {
    throw new AppError(
      'INVALID_STATUS_TRANSITION',
      `Only SUBMITTED records can be verified (current status: ${record.status})`,
      409
    );
  }

  const nextStatus =
    input.decision === VerificationDecision.APPROVED
      ? ConsumptionStatus.VERIFIED
      : ConsumptionStatus.REJECTED;

  const { verification, updatedRecord } = await prisma.$transaction(async (tx) => {
    const createdVerification = await tx.verification.create({
      data: {
        organizationId,
        consumptionRecordId,
        auditorId,
        decision: input.decision,
        comment: input.comment ?? null,
      },
      include: {
        auditor: { select: { id: true, name: true, email: true } },
      },
    });

    const updated = await tx.consumptionRecord.update({
      where: { id: consumptionRecordId },
      data: { status: nextStatus },
      select: {
        id: true,
        status: true,
        resourceType: true,
        enteredById: true,
        updatedAt: true,
      },
    });

    return { verification: createdVerification, updatedRecord: updated };
  });

  return { verification, record: updatedRecord };
}

/**
 * Returns the chronological verification history for a consumption record
 * scoped to the caller's organizationId.
 */
export async function getVerificationHistory(organizationId: string, consumptionRecordId: string) {
  const record = await prisma.consumptionRecord.findFirst({
    where: { id: consumptionRecordId, organizationId },
    select: { id: true },
  });

  if (!record) {
    throw new AppError('NOT_FOUND', 'Consumption record not found', 404);
  }

  return prisma.verification.findMany({
    where: { consumptionRecordId, organizationId },
    include: {
      auditor: { select: { id: true, name: true, email: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
}
