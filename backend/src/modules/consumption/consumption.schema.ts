import { ConsumptionStatus, ResourceType } from '@prisma/client';
import { z } from 'zod';

const resourceTypeEnum = z.nativeEnum(ResourceType);
const statusEnum = z.nativeEnum(ConsumptionStatus);

export const listConsumptionQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  branchId: z.string().uuid('branchId must be a valid UUID').optional(),
  departmentId: z.string().uuid('departmentId must be a valid UUID').optional(),
  resourceType: resourceTypeEnum.optional(),
  status: statusEnum.optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
});

export const consumptionIdParamSchema = z.object({
  id: z.string().uuid('Consumption record id must be a valid UUID'),
});

export const createConsumptionSchema = z
  .object({
    branchId: z.string().uuid('branchId must be a valid UUID').optional(),
    departmentId: z.string().uuid('departmentId must be a valid UUID').optional(),
    resourceType: resourceTypeEnum,
    quantity: z.coerce.number().finite().positive('Quantity must be greater than zero'),
    unit: z.string().trim().min(1, 'Unit is required').max(60),
    periodStart: z.coerce.date(),
    periodEnd: z.coerce.date(),
  })
  .refine((data) => data.periodEnd >= data.periodStart, {
    message: 'periodEnd must be on or after periodStart',
    path: ['periodEnd'],
  });

export const updateConsumptionSchema = z
  .object({
    branchId: z.string().uuid('branchId must be a valid UUID').optional(),
    departmentId: z.string().uuid('departmentId must be a valid UUID').optional(),
    resourceType: resourceTypeEnum.optional(),
    quantity: z.coerce.number().finite().positive('Quantity must be greater than zero').optional(),
    unit: z.string().trim().min(1).max(60).optional(),
    periodStart: z.coerce.date().optional(),
    periodEnd: z.coerce.date().optional(),
  })
  .refine(
    (data) =>
      data.branchId !== undefined ||
      data.departmentId !== undefined ||
      data.resourceType !== undefined ||
      data.quantity !== undefined ||
      data.unit !== undefined ||
      data.periodStart !== undefined ||
      data.periodEnd !== undefined,
    {
      message: 'At least one field must be provided for update',
    }
  );

export type ListConsumptionQuery = z.infer<typeof listConsumptionQuerySchema>;
export type CreateConsumptionInput = z.infer<typeof createConsumptionSchema>;
export type UpdateConsumptionInput = z.infer<typeof updateConsumptionSchema>;
