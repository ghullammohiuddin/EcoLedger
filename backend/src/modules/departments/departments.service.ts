import { Prisma } from '@prisma/client';
import { AppError } from '../../lib/app-error';
import { prisma } from '../../lib/prisma';
import {
  CreateDepartmentInput,
  ListDepartmentsQuery,
  UpdateDepartmentInput,
} from './departments.schema';

async function assertBranchBelongsToOrg(organizationId: string, branchId: string) {
  const branch = await prisma.branch.findFirst({
    where: { id: branchId, organizationId },
  });
  if (!branch) {
    throw new AppError('NOT_FOUND', 'Branch not found in your organization', 404);
  }
  return branch;
}

/**
 * Lists departments scoped strictly to the caller's organizationId (from verified token).
 */
export async function listDepartments(organizationId: string, query: ListDepartmentsQuery) {
  const { page, limit, branchId, search } = query;
  const skip = (page - 1) * limit;

  const where: Prisma.DepartmentWhereInput = {
    organizationId,
    ...(branchId ? { branchId } : {}),
    ...(search
      ? {
          name: { contains: search, mode: 'insensitive' },
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.department.findMany({
      where,
      include: {
        branch: {
          select: { id: true, name: true },
        },
      },
      orderBy: { name: 'asc' },
      skip,
      take: limit,
    }),
    prisma.department.count({ where }),
  ]);

  return {
    items,
    meta: { page, limit, total },
  };
}

/**
 * Returns a single department belonging to the caller's organizationId.
 */
export async function getDepartmentById(organizationId: string, id: string) {
  const department = await prisma.department.findFirst({
    where: { id, organizationId },
    include: {
      branch: {
        select: { id: true, name: true },
      },
    },
  });

  if (!department) {
    throw new AppError('NOT_FOUND', 'Department not found', 404);
  }

  return department;
}

/**
 * Creates a new department inside the caller's organizationId after confirming branch ownership.
 */
export async function createDepartment(organizationId: string, input: CreateDepartmentInput) {
  await assertBranchBelongsToOrg(organizationId, input.branchId);

  return prisma.department.create({
    data: {
      organizationId,
      branchId: input.branchId,
      name: input.name,
    },
  });
}

/**
 * Updates a department only if it (and any new branchId) belongs to the caller's organizationId.
 */
export async function updateDepartment(
  organizationId: string,
  id: string,
  input: UpdateDepartmentInput
) {
  await getDepartmentById(organizationId, id);

  if (input.branchId !== undefined) {
    await assertBranchBelongsToOrg(organizationId, input.branchId);
  }

  return prisma.department.update({
    where: { id },
    data: {
      ...(input.branchId !== undefined ? { branchId: input.branchId } : {}),
      ...(input.name !== undefined ? { name: input.name } : {}),
    },
  });
}

/**
 * Deletes a department only if it belongs to the caller's organizationId.
 */
export async function deleteDepartment(organizationId: string, id: string) {
  await getDepartmentById(organizationId, id);

  return prisma.department.delete({
    where: { id },
  });
}
