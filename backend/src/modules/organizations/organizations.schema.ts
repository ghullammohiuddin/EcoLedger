import { z } from 'zod';

export const listOrganizationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().min(1).max(120).optional(),
  includeInactive: z.enum(['true', 'false']).optional().default('false').transform((v) => v === 'true'),
});

export const organizationIdParamSchema = z.object({
  id: z.string().uuid('Organization id must be a valid UUID'),
});

export const updateOrganizationSchema = z.object({
  name: z.string().trim().min(2, 'Organization name must be at least 2 characters').max(160).optional(),
  industry: z.string().trim().min(2).max(120).optional().nullable(),
});

export type ListOrganizationsQuery = z.infer<typeof listOrganizationsQuerySchema>;
export type UpdateOrganizationInput = z.infer<typeof updateOrganizationSchema>;
