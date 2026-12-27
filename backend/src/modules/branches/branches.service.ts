import { Prisma } from '@prisma/client';
import { AppError } from '../../lib/app-error';
import { prisma } from '../../lib/prisma';
import {
  CreateBranchInput,
  ListBranchesQuery,
  UpdateBranchInput,
} from './branches.schema';

/**
 * Lists branches scoped strictly to the caller's organizationId (from verified token).
 */
export async function listBranches(organizationId: string, query: ListBranchesQuery) {
  const { page, limit, search } = query;
  const skip = (page - 1) * limit;

  const where: Prisma.BranchWhereInput = {
    organizationId,
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { location: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.branch.findMany({
      where,
      orderBy: { name: 'asc' },
      skip,
      take: limit,
    }),
    prisma.branch.count({ where }),
  ]);

  return {
    items,
    meta: { page, limit, total },
  };
}

/**
 * Returns a single branch belonging to the caller's organizationId.
 * Throws 404 if missing or owned by another organization (never leaks existence).
 */
export async function getBranchById(organizationId: string, id: string) {
  const branch = await prisma.branch.findFirst({
    where: { id, organizationId },
  });

  if (!branch) {
    throw new AppError('NOT_FOUND', 'Branch not found', 404);
  }

  return branch;
}

/**
 * Creates a new branch inside the caller's organizationId.
 */
export async function createBranch(organizationId: string, input: CreateBranchInput) {
  return prisma.branch.create({
    data: {
      organizationId,
      name: input.name,
      location: input.location,
    },
  });
}

/**
 * Updates a branch only if it belongs to the caller's organizationId.
 */
export async function updateBranch(
  organizationId: string,
  id: string,
  input: UpdateBranchInput
) {
  await getBranchById(organizationId, id);

  return prisma.branch.update({
    where: { id },
    data: {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.location !== undefined ? { location: input.location } : {}),
    },
  });
}

/**
 * Deletes a branch only if it belongs to the caller's organizationId.
 */
export async function deleteBranch(organizationId: string, id: string) {
  await getBranchById(organizationId, id);

  await prisma.branch.delete({
    where: { id },
  });
}
