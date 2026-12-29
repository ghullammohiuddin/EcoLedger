import { z } from 'zod';

export const listDepartmentsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  branchId: z.string().uuid('branchId must be a valid UUID').optional(),
  search: z.string().trim().min(1).max(120).optional(),
});

export const departmentIdParamSchema = z.object({
  id: z.string().uuid('Department id must be a valid UUID'),
});

export const createDepartmentSchema = z.object({
  branchId: z.string().uuid('branchId must be a valid UUID'),
  name: z.string().trim().min(2, 'Department name must be at least 2 characters').max(120),
});

export const updateDepartmentSchema = z
  .object({
    branchId: z.string().uuid('branchId must be a valid UUID').optional(),
    name: z
      .string()
      .trim()
      .min(2, 'Department name must be at least 2 characters')
      .max(120)
      .optional(),
  })
  .refine((data) => data.branchId !== undefined || data.name !== undefined, {
    message: 'At least one field (branchId or name) must be provided',
  });

export type ListDepartmentsQuery = z.infer<typeof listDepartmentsQuerySchema>;
export type CreateDepartmentInput = z.infer<typeof createDepartmentSchema>;
export type UpdateDepartmentInput = z.infer<typeof updateDepartmentSchema>;
