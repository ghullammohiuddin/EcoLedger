import { Prisma, ResourceType } from '@prisma/client';
import { AppError } from '../../lib/app-error';
import { prisma } from '../../lib/prisma';
import {
  CreateEmissionFactorInput,
  ListEmissionFactorsQuery,
  UpdateEmissionFactorInput,
} from './emission-factors.schema';

/**
 * Lists emission factors visible to the caller:
 * - For Platform Admin (organizationId === null): global defaults only (or all when querying)
 * - For tenant roles: org overrides + global defaults (unless includeGlobal=false)
 */
export async function listEmissionFactors(
  organizationId: string | null,
  query: ListEmissionFactorsQuery
) {
  const { page, limit, resourceType, scope, includeGlobal } = query;
  const skip = (page - 1) * limit;

  let orgFilter: Prisma.EmissionFactorWhereInput = {};
  if (organizationId === null) {
    orgFilter = { organizationId: null };
  } else if (includeGlobal) {
    orgFilter = { OR: [{ organizationId }, { organizationId: null }] };
  } else {
    orgFilter = { organizationId };
  }

  const where: Prisma.EmissionFactorWhereInput = {
    ...orgFilter,
    ...(resourceType ? { resourceType } : {}),
    ...(scope ? { scope } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.emissionFactor.findMany({
      where,
      orderBy: [{ resourceType: 'asc' }, { validFrom: 'desc' }],
      skip,
      take: limit,
    }),
    prisma.emissionFactor.count({ where }),
  ]);

  return {
    items,
    meta: { page, limit, total },
  };
}

/**
 * Finds a single emission factor visible to the caller (own org or global default).
 */
export async function getEmissionFactorById(organizationId: string | null, id: string) {
  const where: Prisma.EmissionFactorWhereInput =
    organizationId === null
      ? { id, organizationId: null }
      : { id, OR: [{ organizationId }, { organizationId: null }] };

  const factor = await prisma.emissionFactor.findFirst({ where });
  if (!factor) {
    throw new AppError('NOT_FOUND', 'Emission factor not found', 404);
  }
  return factor;
}

/**
 * Resolves the active emission factor for a resource type in an organization:
 * org override takes precedence over global default, ordered by latest validFrom.
 */
export async function resolveActiveFactor(organizationId: string, resourceType: ResourceType) {
  const orgFactor = await prisma.emissionFactor.findFirst({
    where: { organizationId, resourceType },
    orderBy: { validFrom: 'desc' },
  });
  if (orgFactor) return orgFactor;

  const globalFactor = await prisma.emissionFactor.findFirst({
    where: { organizationId: null, resourceType },
    orderBy: { validFrom: 'desc' },
  });
  if (!globalFactor) {
    throw new AppError(
      'FACTOR_NOT_FOUND',
      `No active emission factor for ${resourceType}. Ask a Sustainability Manager to add one.`,
      422
    );
  }
  return globalFactor;
}

/**
 * Creates a new emission factor (global default for Platform Admin, org override for org managers).
 */
export async function createEmissionFactor(
  organizationId: string | null,
  input: CreateEmissionFactorInput
) {
  return prisma.emissionFactor.create({
    data: {
      organizationId,
      resourceType: input.resourceType,
      unit: input.unit,
      kgCO2ePerUnit: input.kgCO2ePerUnit.toString(),
      scope: input.scope,
      sourceLabel: input.sourceLabel,
      validFrom: input.validFrom ?? new Date(),
    },
  });
}

/**
 * Updates an emission factor only if the caller owns it (cannot edit global defaults as tenant).
 * Note: updating a factor does NOT retroactively alter existing EmissionRecord snapshots.
 */
export async function updateEmissionFactor(
  organizationId: string | null,
  id: string,
  input: UpdateEmissionFactorInput
) {
  const existing = await prisma.emissionFactor.findFirst({
    where: { id, organizationId },
  });
  if (!existing) {
    throw new AppError(
      'NOT_FOUND',
      'Emission factor not found or not editable by your role',
      404
    );
  }

  return prisma.emissionFactor.update({
    where: { id },
    data: {
      ...(input.unit !== undefined ? { unit: input.unit } : {}),
      ...(input.kgCO2ePerUnit !== undefined
        ? { kgCO2ePerUnit: input.kgCO2ePerUnit.toString() }
        : {}),
      ...(input.scope !== undefined ? { scope: input.scope } : {}),
      ...(input.sourceLabel !== undefined ? { sourceLabel: input.sourceLabel } : {}),
      ...(input.validFrom !== undefined ? { validFrom: input.validFrom } : {}),
    },
  });
}

/**
 * Deletes an emission factor only if the caller owns it.
 */
export async function deleteEmissionFactor(organizationId: string | null, id: string) {
  const existing = await prisma.emissionFactor.findFirst({
    where: { id, organizationId },
  });
  if (!existing) {
    throw new AppError(
      'NOT_FOUND',
      'Emission factor not found or not deletable by your role',
      404
    );
  }

  return prisma.emissionFactor.delete({ where: { id } });
}
