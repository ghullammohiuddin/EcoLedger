import { Prisma } from '@prisma/client';
import { AppError } from '../../lib/app-error';
import { prisma } from '../../lib/prisma';
import { Role } from '../auth/auth.jwt';
import { CreateInviteInput, ListInvitesQuery } from './invites.schema';

const INVITE_INCLUDE = {
  organization: {
    select: { id: true, name: true },
  },
} satisfies Prisma.InviteInclude;

/**
 * Lists invites scoped strictly to the caller's organizationId
 * (from verified token). Platform Admin can list across all organizations.
 */
export async function listInvites(
  organizationId: string | undefined,
  callerRole: string,
  query: ListInvitesQuery
) {
  const { page, limit, search, status } = query;
  const skip = (page - 1) * limit;

  const where: Prisma.InviteWhereInput = {};

  if (callerRole !== Role.PLATFORM_ADMIN && organizationId) {
    where.organizationId = organizationId;
  }

  if (status) {
    where.status = status;
  }

  if (search) {
    where.email = { contains: search, mode: 'insensitive' };
  }

  const [items, total] = await Promise.all([
    prisma.invite.findMany({
      where,
      include: INVITE_INCLUDE,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.invite.count({ where }),
  ]);

  return {
    items,
    meta: { page, limit, total },
  };
}

/**
 * Returns a single invite belonging to the caller's organizationId.
 */
export async function getInviteById(
  organizationId: string | undefined,
  callerRole: string,
  id: string
) {
  const where: Prisma.InviteWhereInput = { id };

  if (callerRole !== Role.PLATFORM_ADMIN && organizationId) {
    where.organizationId = organizationId;
  }

  const invite = await prisma.invite.findFirst({ where, include: INVITE_INCLUDE });

  if (!invite) {
    throw new AppError('INVITE_NOT_FOUND', 'Invite not found', 404);
  }

  return invite;
}

/**
 * Creates a new pending invite inside the caller's organizationId.
 * The organizationId comes from the verified token, never the client.
 */
export async function createInvite(
  organizationId: string,
  input: CreateInviteInput
) {
  // Confirm the organization exists.
  const org = await prisma.organization.findUnique({ where: { id: organizationId } });
  if (!org) {
    throw new AppError('ORG_NOT_FOUND', 'Organization not found', 404);
  }

  return prisma.invite.create({
    data: {
      email: input.email.toLowerCase().trim(),
      organizationId,
      status: 'PENDING',
    },
    include: INVITE_INCLUDE,
  });
}

/**
 * Marks an invite as consumed (used when the invited user accepts the invite).
 */
export async function consumeInvite(id: string) {
  const invite = await prisma.invite.findUnique({ where: { id } });

  if (!invite) {
    throw new AppError('INVITE_NOT_FOUND', 'Invite not found', 404);
  }

  if (invite.status === 'CONSUMED') {
    throw new AppError('INVITE_ALREADY_CONSUMED', 'Invite has already been consumed', 409);
  }

  if (invite.expiresAt && invite.expiresAt < new Date()) {
    throw new AppError('INVITE_EXPIRED', 'Invite has expired', 410);
  }

  return prisma.invite.update({
    where: { id },
    data: { status: 'CONSUMED' },
  });
}

/**
 * Deletes (cancels) an invite belonging to the caller's organizationId.
 */
export async function deleteInvite(
  organizationId: string | undefined,
  callerRole: string,
  id: string
) {
  await getInviteById(organizationId, callerRole, id);

  return prisma.invite.delete({ where: { id } });
}
