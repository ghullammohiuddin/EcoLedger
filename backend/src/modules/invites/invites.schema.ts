import { z } from 'zod';

export const createInviteSchema = z.object({
  email: z.string().email('A valid email is required').max(254),
});

export const inviteIdParamSchema = z.object({
  id: z.string().uuid('Invite id must be a valid UUID'),
});

export const listInvitesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().min(1).max(120).optional(),
  status: z.enum(['PENDING', 'CONSUMED']).optional(),
});

export type CreateInviteInput = z.infer<typeof createInviteSchema>;
export type ListInvitesQuery = z.infer<typeof listInvitesQuerySchema>;
