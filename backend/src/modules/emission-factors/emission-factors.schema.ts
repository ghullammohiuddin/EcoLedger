import { EmissionScope, ResourceType } from '@prisma/client';
import { z } from 'zod';

const resourceTypeEnum = z.nativeEnum(ResourceType);
const scopeEnum = z.nativeEnum(EmissionScope);

export const listEmissionFactorsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  resourceType: resourceTypeEnum.optional(),
  scope: scopeEnum.optional(),
  includeGlobal: z
    .enum(['true', 'false'])
    .optional()
    .default('true')
    .transform((v) => v === 'true'),
});

export const emissionFactorIdParamSchema = z.object({
  id: z.string().uuid('Emission factor id must be a valid UUID'),
});

export const createEmissionFactorSchema = z.object({
  resourceType: resourceTypeEnum,
  unit: z.string().trim().min(1, 'Unit is required').max(60),
  kgCO2ePerUnit: z.coerce
    .number()
    .finite()
    .positive('kgCO2ePerUnit must be greater than zero'),
  scope: scopeEnum,
  sourceLabel: z
    .string()
    .trim()
    .min(2, 'Source label must be at least 2 characters')
    .max(200),
  validFrom: z.coerce.date().optional(),
});

export const updateEmissionFactorSchema = z
  .object({
    unit: z.string().trim().min(1).max(60).optional(),
    kgCO2ePerUnit: z.coerce.number().finite().positive().optional(),
    scope: scopeEnum.optional(),
    sourceLabel: z.string().trim().min(2).max(200).optional(),
    validFrom: z.coerce.date().optional(),
  })
  .refine(
    (data) =>
      data.unit !== undefined ||
      data.kgCO2ePerUnit !== undefined ||
      data.scope !== undefined ||
      data.sourceLabel !== undefined ||
      data.validFrom !== undefined,
    {
      message: 'At least one field must be provided for update',
    }
  );

export type ListEmissionFactorsQuery = z.infer<typeof listEmissionFactorsQuerySchema>;
export type CreateEmissionFactorInput = z.infer<typeof createEmissionFactorSchema>;
export type UpdateEmissionFactorInput = z.infer<typeof updateEmissionFactorSchema>;
