import { Prisma } from '@prisma/client';
import { AppError } from '../../lib/app-error';
import { prisma } from '../../lib/prisma';
import { createInvite } from '../invites/invites.service';
import {
  CreateSupplierInput,
  ListSuppliersQuery,
  UpdateSupplierInput,
} from './suppliers.schema';

/**
 * Lists suppliers scoped strictly to the caller's organizationId (from verified token).
 */
export async function listSuppliers(organizationId: string, query: ListSuppliersQuery) {
  const { page, limit, search } = query;
  const skip = (page - 1) * limit;

  const where: Prisma.SupplierWhereInput = {
    organizationId,
  };

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { contactEmail: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.supplier.findMany({
      where,
      orderBy: { name: 'asc' },
      skip,
      take: limit,
    }),
    prisma.supplier.count({ where }),
  ]);

  return {
    items,
    meta: { page, limit, total },
  };
}

/**
 * Returns a single supplier belonging to the caller's organizationId.
 * Throws 404 if missing or owned by another organization (never leaks existence).
 */
export async function getSupplierById(organizationId: string, id: string) {
  const supplier = await prisma.supplier.findFirst({
    where: { id, organizationId },
  });

  if (!supplier) {
    throw new AppError('NOT_FOUND', 'Supplier not found', 404);
  }

  return supplier;
}

/**
 * Creates a new supplier inside the caller's organizationId.
 * Also sends an invite for the supplier's contact email
 * (reusing Role A's invite flow, without duplicating an existing invite).
 */
export async function createSupplier(organizationId: string, input: CreateSupplierInput) {
  if (input.contactUserId) {
    await assertUserExists(organizationId, input.contactUserId);
  }

  const normalizedEmail = input.contactEmail.toLowerCase().trim();

  const supplier = await prisma.supplier.create({
    data: {
      organizationId,
      name: input.name,
      contactEmail: normalizedEmail,
      ...(input.contactUserId ? { contactUserId: input.contactUserId } : {}),
    },
  });

  await ensureSupplierInvite(organizationId, normalizedEmail);

  return supplier;
}

/**
 * Updates a supplier only if it belongs to the caller's organizationId.
 */
export async function updateSupplier(
  organizationId: string,
  id: string,
  input: UpdateSupplierInput
) {
  await getSupplierById(organizationId, id);

  const data: {
    name?: string;
    contactEmail?: string;
    contactUserId?: string | null;
  } = {};

  if (input.name !== undefined) data.name = input.name;
  if (input.contactEmail !== undefined) {
    data.contactEmail = input.contactEmail.toLowerCase().trim();
  }
  if (input.contactUserId !== undefined) {
    await assertUserExists(organizationId, input.contactUserId);
    data.contactUserId = input.contactUserId;
  }

  return prisma.supplier.update({
    where: { id },
    data,
  });
}

/**
 * Deletes a supplier only if it belongs to the caller's organizationId.
 */
export async function deleteSupplier(organizationId: string, id: string) {
  await getSupplierById(organizationId, id);

  return prisma.supplier.delete({ where: { id } });
}

/**
 * Sends an invite for the supplier contact email unless one already exists
 * for that email in the organization (reuses Role A's invite flow).
 */
async function ensureSupplierInvite(organizationId: string, email: string) {
  const existing = await prisma.invite.findFirst({
    where: { email, organizationId },
  });

  if (!existing) {
    await createInvite(organizationId, { email });
  }
}

/**
 * Verifies that the given user id belongs to the organization.
 */
async function assertUserExists(organizationId: string, userId: string) {
  const user = await prisma.user.findFirst({
    where: { id: userId, organizationId },
  });

  if (!user) {
    throw new AppError('NOT_FOUND', 'User not found in your organization', 404);
  }
}
