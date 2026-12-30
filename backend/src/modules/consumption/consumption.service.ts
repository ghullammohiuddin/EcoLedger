import { ConsumptionStatus, Prisma, ResourceType } from '@prisma/client';
import { AppError } from '../../lib/app-error';
import { notify } from '../../lib/notify';
import { prisma } from '../../lib/prisma';
import { Role } from '../auth/auth.jwt';
import { calculateEmissions } from '../emissions/emissions.calculator';
import { resolveActiveFactor } from '../emission-factors/emission-factors.service';
import {
  CreateConsumptionInput,
  ListConsumptionQuery,
  UpdateConsumptionInput,
} from './consumption.schema';

interface CallerContext {
  id: string;
  role: Role;
  organizationId: string;
}

function periodsOverlap(
  startA: Date,
  endA: Date,
  startB: Date,
  endB: Date
): boolean {
  return startA <= endB && endA >= startB;
}

interface PeriodOverlapCheckInput {
  organizationId: string;
  branchId: string | null;
  departmentId: string | null;
  resourceType: ResourceType;
  periodStart: Date;
  periodEnd: Date;
  ignoreRecordId?: string;
}

/**
 * Rejects the operation when an existing (non-REJECTED) record for the same
 * organization, branch, department and resource type overlaps
 * [periodStart, periodEnd]. The record with id `ignoreRecordId`
 * (used when editing) is ignored, as are REJECTED records.
 */
async function assertNoPeriodOverlap(input: PeriodOverlapCheckInput) {
  const candidates = await prisma.consumptionRecord.findMany({
    where: {
      organizationId: input.organizationId,
      resourceType: input.resourceType,
      status: { not: ConsumptionStatus.REJECTED },
    },
  });

  for (const existing of candidates) {
    if (existing.status === ConsumptionStatus.REJECTED) continue;
    if (input.ignoreRecordId && existing.id === input.ignoreRecordId) continue;
    if (existing.branchId !== input.branchId) continue;
    if (existing.departmentId !== input.departmentId) continue;
    if (
      periodsOverlap(input.periodStart, input.periodEnd, existing.periodStart, existing.periodEnd)
    ) {
      throw new AppError(
        'CONFLICT',
        'Consumption period overlaps an existing record for the same branch, department and resource type',
        409
      );
    }
  }
}

async function getDeptManagerDepartment(caller: CallerContext): Promise<{
  departmentId: string;
  branchId: string | null;
}> {
  const user = await prisma.user.findFirst({
    where: { id: caller.id, organizationId: caller.organizationId },
    select: { departmentId: true, branchId: true },
  });
  if (!user?.departmentId) {
    throw new AppError(
      'RBAC_DEPARTMENT_REQUIRED',
      'Department Manager must be assigned to a department',
      403
    );
  }
  return { departmentId: user.departmentId, branchId: user.branchId };
}

/**
 * Lists consumption records scoped strictly by organizationId from token.
 * Department Managers are additionally restricted to their own department.
 */
export async function listConsumptionRecords(
  caller: CallerContext,
  query: ListConsumptionQuery
) {
  const { page, limit, branchId, departmentId, resourceType, status, from, to } = query;
  const skip = (page - 1) * limit;

  let scopedDepartmentId = departmentId;
  if (caller.role === Role.DEPT_MANAGER) {
    const scope = await getDeptManagerDepartment(caller);
    scopedDepartmentId = scope.departmentId;
  }

  const where: Prisma.ConsumptionRecordWhereInput = {
    organizationId: caller.organizationId,
    ...(branchId ? { branchId } : {}),
    ...(scopedDepartmentId ? { departmentId: scopedDepartmentId } : {}),
    ...(resourceType ? { resourceType } : {}),
    ...(status ? { status } : {}),
    ...(from || to
      ? {
          periodStart: {
            ...(from ? { gte: from } : {}),
            ...(to ? { lte: to } : {}),
          },
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.consumptionRecord.findMany({
      where,
      include: {
        branch: { select: { id: true, name: true } },
        department: { select: { id: true, name: true } },
        emissionRecord: true,
      },
      orderBy: [{ periodStart: 'desc' }, { createdAt: 'desc' }],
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
 * Returns a single consumption record scoped by organizationId (and departmentId for DEPT_MANAGER).
 */
export async function getConsumptionRecordById(caller: CallerContext, id: string) {
  const where: Prisma.ConsumptionRecordWhereInput = {
    id,
    organizationId: caller.organizationId,
  };

  if (caller.role === Role.DEPT_MANAGER) {
    const scope = await getDeptManagerDepartment(caller);
    where.departmentId = scope.departmentId;
  }

  const record = await prisma.consumptionRecord.findFirst({
    where,
    include: {
      branch: { select: { id: true, name: true } },
      department: { select: { id: true, name: true } },
      emissionRecord: true,
    },
  });

  if (!record) {
    throw new AppError('NOT_FOUND', 'Consumption record not found', 404);
  }

  return record;
}

/**
 * Creates a consumption record in DRAFT status and calculates its EmissionRecord snapshot.
 */
export async function createConsumptionRecord(
  caller: CallerContext,
  input: CreateConsumptionInput
) {
  let branchId = input.branchId ?? null;
  let departmentId = input.departmentId ?? null;

  if (caller.role === Role.DEPT_MANAGER) {
    const scope = await getDeptManagerDepartment(caller);
    if (departmentId && departmentId !== scope.departmentId) {
      throw new AppError(
        'RBAC_DEPARTMENT_SCOPE',
        'Department Managers can only create records for their own department',
        403
      );
    }
    departmentId = scope.departmentId;
    if (!branchId && scope.branchId) {
      branchId = scope.branchId;
    }
  }

  if (branchId) {
    const branch = await prisma.branch.findFirst({
      where: { id: branchId, organizationId: caller.organizationId },
    });
    if (!branch) {
      throw new AppError('NOT_FOUND', 'Branch not found in your organization', 404);
    }
  }

  if (departmentId) {
    const dept = await prisma.department.findFirst({
      where: { id: departmentId, organizationId: caller.organizationId },
    });
    if (!dept) {
      throw new AppError('NOT_FOUND', 'Department not found in your organization', 404);
    }
    if (!branchId) {
      branchId = dept.branchId;
    }
  }

  await assertNoPeriodOverlap({
    organizationId: caller.organizationId,
    branchId,
    departmentId,
    resourceType: input.resourceType,
    periodStart: input.periodStart,
    periodEnd: input.periodEnd,
  });

  const factor = await resolveActiveFactor(caller.organizationId, input.resourceType);
  const calculation = calculateEmissions(input.quantity, input.unit, {
    id: factor.id,
    resourceType: factor.resourceType,
    unit: factor.unit,
    kgCO2ePerUnit: Number(factor.kgCO2ePerUnit),
    scope: factor.scope,
    sourceLabel: factor.sourceLabel,
    validFrom: factor.validFrom,
  });

  const record = await prisma.consumptionRecord.create({
    data: {
      organizationId: caller.organizationId,
      branchId,
      departmentId,
      resourceType: input.resourceType,
      quantity: input.quantity.toString(),
      unit: input.unit,
      periodStart: input.periodStart,
      periodEnd: input.periodEnd,
      status: ConsumptionStatus.DRAFT,
      enteredById: caller.id,
    },
  });

  const emissionRecord = await prisma.emissionRecord.create({
    data: {
      organizationId: caller.organizationId,
      consumptionRecordId: record.id,
      factorId: factor.id,
      factorSnapshot: calculation.factorSnapshot as unknown as Prisma.InputJsonValue,
      kgCO2e: calculation.kgCO2e.toString(),
      scope: calculation.scope,
    },
  });

  return { ...record, emissionRecord };
}

/**
 * Updates a consumption record only while DRAFT (or REJECTED, which resets it to DRAFT)
 * and refreshes its EmissionRecord snapshot.
 */
export async function updateConsumptionRecord(
  caller: CallerContext,
  id: string,
  input: UpdateConsumptionInput
) {
  const existing = await getConsumptionRecordById(caller, id);

  if (existing.status !== ConsumptionStatus.DRAFT && existing.status !== ConsumptionStatus.REJECTED) {
    throw new AppError(
      'INVALID_STATUS_TRANSITION',
      `Cannot edit a consumption record in ${existing.status} status. Only DRAFT or REJECTED records can be edited.`,
      409
    );
  }

  const nextResourceType = input.resourceType ?? existing.resourceType;
  const nextQuantity = input.quantity ?? Number(existing.quantity);
  const nextUnit = input.unit ?? existing.unit;
  const nextPeriodStart = input.periodStart ?? existing.periodStart;
  const nextPeriodEnd = input.periodEnd ?? existing.periodEnd;

  if (nextPeriodEnd < nextPeriodStart) {
    throw new AppError(
      'VALIDATION_ERROR',
      'periodEnd must be on or after periodStart',
      400
    );
  }

  const nextBranchId = input.branchId !== undefined ? input.branchId : existing.branchId;
  const nextDepartmentId =
    input.departmentId !== undefined ? input.departmentId : existing.departmentId;

  await assertNoPeriodOverlap({
    organizationId: caller.organizationId,
    branchId: nextBranchId,
    departmentId: nextDepartmentId,
    resourceType: nextResourceType,
    periodStart: nextPeriodStart,
    periodEnd: nextPeriodEnd,
    ignoreRecordId: id,
  });

  const factor = await resolveActiveFactor(caller.organizationId, nextResourceType);
  const calculation = calculateEmissions(nextQuantity, nextUnit, {
    id: factor.id,
    resourceType: factor.resourceType,
    unit: factor.unit,
    kgCO2ePerUnit: Number(factor.kgCO2ePerUnit),
    scope: factor.scope,
    sourceLabel: factor.sourceLabel,
    validFrom: factor.validFrom,
  });

  const updated = await prisma.consumptionRecord.update({
    where: { id },
    data: {
      ...(input.branchId !== undefined ? { branchId: input.branchId } : {}),
      ...(input.departmentId !== undefined ? { departmentId: input.departmentId } : {}),
      resourceType: nextResourceType,
      quantity: nextQuantity.toString(),
      unit: nextUnit,
      periodStart: nextPeriodStart,
      periodEnd: nextPeriodEnd,
      status: ConsumptionStatus.DRAFT,
    },
  });

  const emissionRecord = await prisma.emissionRecord.upsert({
    where: { consumptionRecordId: id },
    update: {
      factorId: factor.id,
      factorSnapshot: calculation.factorSnapshot as unknown as Prisma.InputJsonValue,
      kgCO2e: calculation.kgCO2e.toString(),
      scope: calculation.scope,
    },
    create: {
      organizationId: caller.organizationId,
      consumptionRecordId: id,
      factorId: factor.id,
      factorSnapshot: calculation.factorSnapshot as unknown as Prisma.InputJsonValue,
      kgCO2e: calculation.kgCO2e.toString(),
      scope: calculation.scope,
    },
  });

  return { ...updated, emissionRecord };
}

/**
 * Submits a DRAFT consumption record for auditor verification (DRAFT -> SUBMITTED),
 * ensures an EmissionRecord snapshot exists, and notifies active auditors in the org.
 */
export async function submitConsumptionRecord(caller: CallerContext, id: string) {
  const existing = await getConsumptionRecordById(caller, id);

  if (existing.status !== ConsumptionStatus.DRAFT) {
    throw new AppError(
      'INVALID_STATUS_TRANSITION',
      `Only DRAFT records can be submitted (current status: ${existing.status})`,
      409
    );
  }

  const factor = await resolveActiveFactor(caller.organizationId, existing.resourceType);
  const calculation = calculateEmissions(Number(existing.quantity), existing.unit, {
    id: factor.id,
    resourceType: factor.resourceType,
    unit: factor.unit,
    kgCO2ePerUnit: Number(factor.kgCO2ePerUnit),
    scope: factor.scope,
    sourceLabel: factor.sourceLabel,
    validFrom: factor.validFrom,
  });

  await prisma.emissionRecord.upsert({
    where: { consumptionRecordId: id },
    update: {}, // preserve existing snapshot if already calculated
    create: {
      organizationId: caller.organizationId,
      consumptionRecordId: id,
      factorId: factor.id,
      factorSnapshot: calculation.factorSnapshot as unknown as Prisma.InputJsonValue,
      kgCO2e: calculation.kgCO2e.toString(),
      scope: calculation.scope,
    },
  });

  const submitted = await prisma.consumptionRecord.update({
    where: { id },
    data: { status: ConsumptionStatus.SUBMITTED },
    include: { emissionRecord: true },
  });

  const auditors = await prisma.user.findMany({
    where: {
      organizationId: caller.organizationId,
      role: Role.AUDITOR,
      isActive: true,
    },
    select: { id: true },
  });

  await Promise.all(
    auditors.map((auditor) =>
      notify({
        userId: auditor.id,
        type: 'CONSUMPTION_SUBMITTED',
        message: `New ${existing.resourceType} consumption record (${Number(existing.quantity)} ${existing.unit}) submitted for verification.`,
        meta: { consumptionRecordId: submitted.id },
      })
    )
  );

  return submitted;
}
