import { prisma } from './prisma';
import type { AuditLog } from '@prisma/client';
import type { Prisma } from '@prisma/client';

export interface AuditLogInput {
  userId?: string;
  organizationId?: string;
  action: string;
  entity: string;
  entityId?: string;
  meta?: Record<string, unknown>;
}

/**
 * Writes an audit log entry. Call this on create, update, delete,
 * approve, reject and login (see PROJECT_CONTEXT.md rule 6).
 */
export async function auditLog(input: AuditLogInput): Promise<AuditLog> {
  const data: Prisma.AuditLogUncheckedCreateInput = {
    action: input.action,
    entity: input.entity,
  };

  if (input.userId) data.userId = input.userId;
  if (input.organizationId) data.organizationId = input.organizationId;
  if (input.entityId) data.entityId = input.entityId;
  if (input.meta) data.meta = input.meta as Prisma.InputJsonValue;

  return prisma.auditLog.create({ data });
}

// Alias used in the rules: "call audit.log(...)"
export const audit = auditLog;
