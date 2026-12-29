import { ConsumptionStatus, Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import {
  getEmissionFactorById,
  resolveActiveFactor,
} from '../emission-factors/emission-factors.service';
import { calculateEmissions, roundEmissions } from './emissions.calculator';
import { CalculatePreviewInput, EmissionsSummaryQuery } from './emissions.schema';

/**
 * Pure preview calculation ("what-if" calculator). Never persists records.
 */
export async function previewEmissionsCalculation(
  organizationId: string,
  input: CalculatePreviewInput
) {
  const factor = input.factorId
    ? await getEmissionFactorById(organizationId, input.factorId)
    : await resolveActiveFactor(organizationId, input.resourceType);

  return calculateEmissions(input.quantity, input.unit, {
    id: factor.id,
    resourceType: factor.resourceType,
    unit: factor.unit,
    kgCO2ePerUnit: Number(factor.kgCO2ePerUnit),
    scope: factor.scope,
    sourceLabel: factor.sourceLabel,
    validFrom: factor.validFrom,
  });
}

export interface SummaryBucket {
  key: string;
  label: string;
  kgCO2e: number;
  recordCount: number;
}

/**
 * Aggregates emissions strictly scoped to organizationId.
 * When verifiedOnly is true (default), only VERIFIED consumption records are included.
 */
export async function getEmissionsSummary(
  organizationId: string,
  query: EmissionsSummaryQuery
) {
  const { groupBy, from, to, verifiedOnly } = query;

  const where: Prisma.EmissionRecordWhereInput = {
    organizationId,
    consumptionRecord: {
      organizationId,
      ...(verifiedOnly ? { status: ConsumptionStatus.VERIFIED } : {}),
      ...(from || to
        ? {
            periodStart: {
              ...(from ? { gte: from } : {}),
              ...(to ? { lte: to } : {}),
            },
          }
        : {}),
    },
  };

  const records = await prisma.emissionRecord.findMany({
    where,
    include: {
      consumptionRecord: {
        select: {
          periodStart: true,
          branchId: true,
          departmentId: true,
          branch: { select: { name: true } },
          department: { select: { name: true } },
        },
      },
    },
  });

  const buckets = new Map<string, SummaryBucket>();
  let totalKgCO2e = 0;

  for (const record of records) {
    const value = Number(record.kgCO2e);
    totalKgCO2e += value;

    let key = 'unknown';
    let label = 'Unknown';

    if (groupBy === 'scope') {
      key = record.scope;
      label = record.scope.replace('_', ' ');
    } else if (groupBy === 'branch') {
      key = record.consumptionRecord.branchId ?? 'unassigned';
      label = record.consumptionRecord.branch?.name ?? 'Unassigned';
    } else if (groupBy === 'department') {
      key = record.consumptionRecord.departmentId ?? 'unassigned';
      label = record.consumptionRecord.department?.name ?? 'Unassigned';
    } else if (groupBy === 'month') {
      const d = new Date(record.consumptionRecord.periodStart);
      const yyyy = d.getUTCFullYear();
      const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
      key = `${yyyy}-${mm}`;
      label = key;
    }

    const existing = buckets.get(key) ?? { key, label, kgCO2e: 0, recordCount: 0 };
    existing.kgCO2e = roundEmissions(existing.kgCO2e + value);
    existing.recordCount += 1;
    buckets.set(key, existing);
  }

  const items = Array.from(buckets.values()).sort((a, b) => a.key.localeCompare(b.key));

  return {
    groupBy,
    verifiedOnly,
    totalKgCO2e: roundEmissions(totalKgCO2e),
    recordCount: records.length,
    buckets: items,
  };
}
