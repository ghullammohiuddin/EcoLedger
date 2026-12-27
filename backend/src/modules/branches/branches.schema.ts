import { z } from 'zod';

export const listBranchesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().min(1).max(120).optional(),
  includeInactive: z.enum(['true', 'false']).optional().default('false').transform((v) => v === 'true'),
});

export const branchIdParamSchema = z.object({
  id: z.string().uuid('Branch id must be a valid UUID'),
});

export const createBranchSchema = z.object({
  name: z.string().trim().min(2, 'Branch name must be at least 2 characters').max(120),
  location: z.string().trim().min(2).max(200).optional(),
});

export const updateBranchSchema = z
  .object({
    name: z.string().trim().min(2, 'Branch name must be at least 2 characters').max(120).optional(),
    location: z.string().trim().min(2).max(200).nullable().optional(),
  })
  .refine((data) => data.name !== undefined || data.location !== undefined, {
    message: 'At least one field (name or location) must be provided',
  });

export type ListBranchesQuery = z.infer<typeof listBranchesQuerySchema>;
export type CreateBranchInput = z.infer<typeof createBranchSchema>;
export type UpdateBranchInput = z.infer<typeof updateBranchSchema>;
