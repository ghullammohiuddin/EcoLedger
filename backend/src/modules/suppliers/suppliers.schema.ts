import { z } from 'zod';

export const listSuppliersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().min(1).max(120).optional(),
});

export const supplierIdParamSchema = z.object({
  id: z.string().uuid('Supplier id must be a valid UUID'),
});

export const createSupplierSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120),
  contactEmail: z.string().email('A valid email is required').max(254),
  contactUserId: z.string().uuid('contactUserId must be a valid UUID').optional(),
});

export const updateSupplierSchema = z
  .object({
    name: z.string().trim().min(1).max(120).optional(),
    contactEmail: z.string().email().max(254).optional(),
    contactUserId: z.string().uuid().optional(),
  })
  .refine(
    (data) =>
      data.name !== undefined ||
      data.contactEmail !== undefined ||
      data.contactUserId !== undefined,
    { message: 'At least one field must be provided' }
  );

export type ListSuppliersQuery = z.infer<typeof listSuppliersQuerySchema>;
export type CreateSupplierInput = z.infer<typeof createSupplierSchema>;
export type UpdateSupplierInput = z.infer<typeof updateSupplierSchema>;
