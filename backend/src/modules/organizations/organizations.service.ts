import { Prisma } from '@prisma/client';
import { AppError } from '../../lib/app-error';
import { prisma } from '../../lib/prisma';
import { Role } from '../auth/auth.jwt';
import {
  ListOrganizationsQuery,
  UpdateOrganizationInput,
} from './organizations.schema';

const IS_UNIQUE_VIOLATION = 'P2002';

function handlePrismaError(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === IS_UNIQUE_VIOLATION) {
    throw new AppError(
      'ORGANIZATION_NAME_TAKEN',
      'An organization with this name already exists',
      409
    );
  }
  throw error;
}

/**
 * Builds the where clause for listing organizations.
 * Platform Admin sees all organizations; others see only their own.
 */
function buildWhere(organizationId: string | undefined, callerRole: string, query: ListOrganizationsQuery) {
  const { search, includeInactive } = query;
  const where: Prisma.OrganizationWhereInput = {};

  if (callerRole !== Role.PLATFORM_ADMIN && organizationId) {
    where.id = organizationId;
  }

  if (!includeInactive) {
    where.status = 'ACTIVE';
  }

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { industry: { contains: search, mode: 'insensitive' } },
    ];
  }

  return where;
}

export interface OrganizationListResult {
  items: Array<{
    id: string;
    name: string;
    industry: string | null;
    status: string;
    createdAt: Date;
    updatedAt: Date;
  }>;
  meta: { page: number; limit: number; total: number };
}

export async function listOrganizations(
  organizationId: string | undefined,
  callerRole: string,
  query: ListOrganizationsQuery
): Promise<OrganizationListResult> {
  const { page, limit } = query;
  const skip = (page - 1) * limit;
  const where = buildWhere(organizationId, callerRole, query);

  const [items, total] = await Promise.all([
    prisma.organization.findMany({
      where,
      orderBy: { name: 'asc' },
      skip,
      take: limit,
    }),
    prisma.organization.count({ where }),
  ]);

  return {
    items,
    meta: { page, limit, total },
  };
}

export async function getOrganizationById(
  organizationId: string | undefined,
  callerRole: string,
  id: string
) {
  const where: Prisma.OrganizationWhereInput = { id };

  if (callerRole !== Role.PLATFORM_ADMIN) {
    if (!organizationId || organizationId !== id) {
      throw new AppError('ORGANIZATION_NOT_FOUND', 'Organization not found', 404);
    }
  }

  const org = await prisma.organization.findFirst({ where });

  if (!org) {
    throw new AppError('ORGANIZATION_NOT_FOUND', 'Organization not found', 404);
  }

  return org;
}

export async function updateOrganization(
  organizationId: string | undefined,
  callerRole: string,
  id: string,
  input: UpdateOrganizationInput
) {
  await getOrganizationById(organizationId, callerRole, id);

  try {
    return await prisma.organization.update({
      where: { id },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.industry !== undefined ? { industry: input.industry } : {}),
      },
    });
  } catch (error) {
    handlePrismaError(error);
  }
}

export async function deactivateOrganization(
  organizationId: string | undefined,
  callerRole: string,
  id: string
) {
  await getOrganizationById(organizationId, callerRole, id);

  return prisma.organization.update({
    where: { id },
    data: { status: 'SUSPENDED' },
  });
}
