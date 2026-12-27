import { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import type { ListAuditLogsQuery } from './audit.schema';

/**
 * Lists audit logs. Platform Admin (organizationId = null) sees all;
 * every other role only sees logs of their own organization.
 */
export async function listAuditLogs(
  organizationId: string | null,
  query: ListAuditLogsQuery
) {
  const where: Prisma.AuditLogWhereInput = {};

  if (organizationId) {
    where.organizationId = organizationId;
  }
  if (query.userId) {
    where.userId = query.userId;
  }
  if (query.action) {
    where.action = query.action;
  }

  if (query.from || query.to) {
    where.createdAt = {};
    if (query.from) {
      where.createdAt.gte = new Date(query.from);
    }
    if (query.to) {
      where.createdAt.lte = new Date(query.to);
    }
  }

  return prisma.auditLog.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  });
}
