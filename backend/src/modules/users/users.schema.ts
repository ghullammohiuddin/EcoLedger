import { z } from 'zod';
import { Role } from '../auth/auth.jwt';

export const listUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().min(1).max(120).optional(),
  includeInactive: z.enum(['true', 'false']).optional().default('false').transform((v) => v === 'true'),
});

export const userIdParamSchema = z.object({
  id: z.string().uuid('User id must be a valid UUID'),
});

export const updateUserSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(120).optional(),
  role: z.nativeEnum(Role).optional(),
  isActive: z.boolean().optional(),
  branchId: z.string().uuid('branchId must be a valid UUID').optional(),
});

export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
