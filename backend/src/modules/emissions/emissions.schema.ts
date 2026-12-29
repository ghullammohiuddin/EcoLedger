import { ResourceType } from '@prisma/client';
import { z } from 'zod';

const resourceTypeEnum = z.nativeEnum(ResourceType);

export const calculatePreviewSchema = z.object({
  resourceType: resourceTypeEnum,
  quantity: z.coerce.number().finite().positive('Quantity must be greater than zero'),
  unit: z.string().trim().min(1, 'Unit is required').max(60),
  factorId: z.string().uuid('factorId must be a valid UUID').optional(),
});

export const emissionsSummaryQuerySchema = z.object({
  groupBy: z
    .enum(['scope', 'branch', 'department', 'month'])
    .default('scope'),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  verifiedOnly: z
    .enum(['true', 'false'])
    .optional()
    .default('true')
    .transform((v) => v === 'true'),
});

export type CalculatePreviewInput = z.infer<typeof calculatePreviewSchema>;
export type EmissionsSummaryQuery = z.infer<typeof emissionsSummaryQuerySchema>;
