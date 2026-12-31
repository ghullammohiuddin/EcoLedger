import { Prisma } from '@prisma/client';
import { AppError } from '../../lib/app-error';
import { prisma } from '../../lib/prisma';
import { Role } from '../auth/auth.jwt';
import {
  ListUsersQuery,
  UpdateUserInput,
} from './users.schema';

const IS_UNIQUE_VIOLATION = 'P2002';

function handlePrismaError(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === IS_UNIQUE_VIOLATION) {
    throw new AppError(
      'USER_EMAIL_TAKEN',
      'A user with this email already exists in your organization',
      409
    );
  }
  throw error;
}

async function assertBranchBelongsToOrg(organizationId: string, branchId: string) {
  const branch = await prisma.branch.findFirst({
    where: { id: branchId, organizationId },
  });
  if (!branch) {
    throw new AppError('BRANCH_NOT_FOUND_IN_ORG', 'Branch not found in your organization', 404);
  }
  return branch;
}

/**
 * Builds the where clause for listing users, scoped by organizationId
 * unless the caller is a Platform Admin.
 */
function buildWhere(organizationId: string | undefined, callerRole: string, query: ListUsersQuery) {
  const { search, includeInactive } = query;
  const where: Prisma.UserWhereInput = {};

  if (callerRole !== Role.PLATFORM_ADMIN && organizationId) {
    where.organizationId = organizationId;
  }

  if (!includeInactive) {
    where.isActive = true;
  }

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
    ];
  }

  return where;
}

export interface UserListResult {
  items: Array<{
    id: string;
    email: string;
    name: string;
    role: string;
    organizationId: string | null;
    branchId: string | null;
    departmentId: string | null;
    isActive: boolean;
    emailVerified: boolean;
    createdAt: Date;
  }>;
  meta: { page: number; limit: number; total: number };
}

export async function listUsers(
  organizationId: string | undefined,
  callerRole: string,
  query: ListUsersQuery
): Promise<UserListResult> {
  const { page, limit } = query;
  const skip = (page - 1) * limit;
  const where = buildWhere(organizationId, callerRole, query);

  const [items, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { name: 'asc' },
      skip,
      take: limit,
    }),
    prisma.user.count({ where }),
  ]);

  return {
    items,
    meta: { page, limit, total },
  };
}

export async function getUserById(
  organizationId: string | undefined,
  callerRole: string,
  id: string
) {
  const where: Prisma.UserWhereInput = { id };

  if (callerRole !== Role.PLATFORM_ADMIN && organizationId) {
    where.organizationId = organizationId;
  }

  const user = await prisma.user.findFirst({ where });

  if (!user) {
    throw new AppError('USER_NOT_FOUND', 'User not found', 404);
  }

  return user;
}

export async function updateUser(
  organizationId: string | undefined,
  callerRole: string,
  id: string,
  input: UpdateUserInput
) {
  await getUserById(organizationId, callerRole, id);

  if (input.branchId !== undefined) {
    if (!organizationId) {
      throw new AppError(
        'RBAC_TENANT_ISOLATION',
        'Tenant isolation: organizationId required from token',
        403
      );
    }
    await assertBranchBelongsToOrg(organizationId, input.branchId);
  }

  try {
    return await prisma.user.update({
      where: { id },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.role !== undefined ? { role: input.role } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
        ...(input.branchId !== undefined ? { branchId: input.branchId } : {}),
      },
    });
  } catch (error) {
    handlePrismaError(error);
  }
}

export async function deactivateUser(
  organizationId: string | undefined,
  callerRole: string,
  id: string
) {
  await getUserById(organizationId, callerRole, id);

  return prisma.user.update({
    where: { id },
    data: { isActive: false },
  });
}
