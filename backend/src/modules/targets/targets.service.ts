import { AppError } from '../../lib/app-error';
import { prisma } from '../../lib/prisma';
import { roundEmissions } from '../emissions/emissions.calculator';
import { getEmissionsSummary } from '../emissions/emissions.service';
import {
  CreateTargetInput,
  ListTargetsQuery,
  UpdateTargetInput,
} from './targets.schema';

export type TargetStatus = 'ON_TRACK' | 'AT_RISK' | 'OFF_TRACK';

export interface TargetProgressResult {
  target: {
    id: string;
    metric: string;
    baselineYear: number;
    baselineValue: number;
    reductionPercent: number;
    deadline: Date;
  };
  currentTotalKgCO2e: number;
  targetValueKgCO2e: number;
  progress: number;
  status: TargetStatus;
}

/**
 * Lists targets scoped strictly to the caller's organizationId (from verified token).
 */
export async function listTargets(organizationId: string, query: ListTargetsQuery) {
  const { page, limit } = query;
  const skip = (page - 1) * limit;

  const where = { organizationId };

  const [items, total] = await Promise.all([
    prisma.target.findMany({
      where,
      orderBy: { metric: 'asc' },
      skip,
      take: limit,
    }),
    prisma.target.count({ where }),
  ]);

  return {
    items,
    meta: { page, limit, total },
  };
}

/**
 * Returns a single target belonging to the caller's organizationId.
 */
export async function getTargetById(organizationId: string, id: string) {
  const target = await prisma.target.findFirst({
    where: { id, organizationId },
  });

  if (!target) {
    throw new AppError('NOT_FOUND', 'Target not found', 404);
  }

  return target;
}

/**
 * Creates a new target inside the caller's organizationId.
 */
export async function createTarget(organizationId: string, input: CreateTargetInput) {
  return prisma.target.create({
    data: {
      organizationId,
      metric: input.metric,
      baselineYear: input.baselineYear,
      baselineValue: String(input.baselineValue),
      reductionPercent: String(input.reductionPercent),
      deadline: input.deadline,
    },
  });
}

/**
 * Updates a target only if it belongs to the caller's organizationId.
 */
export async function updateTarget(
  organizationId: string,
  id: string,
  input: UpdateTargetInput
) {
  await getTargetById(organizationId, id);

  const data: {
    metric?: string;
    baselineYear?: number;
    baselineValue?: string;
    reductionPercent?: string;
    deadline?: Date;
  } = {};

  if (input.metric !== undefined) data.metric = input.metric;
  if (input.baselineYear !== undefined) data.baselineYear = input.baselineYear;
  if (input.baselineValue !== undefined) data.baselineValue = String(input.baselineValue);
  if (input.reductionPercent !== undefined) data.reductionPercent = String(input.reductionPercent);
  if (input.deadline !== undefined) data.deadline = input.deadline;

  return prisma.target.update({
    where: { id },
    data,
  });
}

/**
 * Deletes a target only if it belongs to the caller's organizationId.
 */
export async function deleteTarget(organizationId: string, id: string) {
  await getTargetById(organizationId, id);
  return prisma.target.delete({ where: { id } });
}

/**
 * Computes target progress from the total VERIFIED emissions
 * (via Role B's emissions summary) and the target's baseline/reduction.
 *
 * targetValue = baselineValue * (1 - reductionPercent / 100)
 * progress = how much of the gap (baseline -> targetValue) has been closed.
 * status:
 *  - ON_TRACK  when current emissions are at or below targetValue
 *  - OFF_TRACK when current emissions are at or above baseline
 *  - AT_RISK  when current emissions are between targetValue and baseline
 */
export async function getTargetProgress(
  organizationId: string,
  targetId: string
): Promise<TargetProgressResult> {
  const target = await prisma.target.findFirst({
    where: { id: targetId, organizationId },
  });

  if (!target) {
    throw new AppError('NOT_FOUND', 'Target not found', 404);
  }

  const summary = await getEmissionsSummary(organizationId, {
    groupBy: 'scope',
    verifiedOnly: true,
  });
  const currentKgCO2e = summary.totalKgCO2e;

  const baseline = Number(target.baselineValue);
  const reductionPercent = Number(target.reductionPercent);
  const targetValue = baseline * (1 - reductionPercent / 100);

  let status: TargetStatus;
  if (currentKgCO2e <= targetValue) {
    status = 'ON_TRACK';
  } else if (currentKgCO2e >= baseline) {
    status = 'OFF_TRACK';
  } else {
    status = 'AT_RISK';
  }

  let progress: number;
  if (baseline > targetValue) {
    progress = (baseline - currentKgCO2e) / (baseline - targetValue);
  } else {
    progress = currentKgCO2e <= targetValue ? 1 : 0;
  }
  progress = Math.min(1, Math.max(0, progress));

  return {
    target: {
      id: target.id,
      metric: target.metric,
      baselineYear: target.baselineYear,
      baselineValue: Number(target.baselineValue),
      reductionPercent: Number(target.reductionPercent),
      deadline: target.deadline,
    },
    currentTotalKgCO2e: roundEmissions(currentKgCO2e),
    targetValueKgCO2e: roundEmissions(targetValue),
    progress: roundEmissions(progress, 4),
    status,
  };
}
