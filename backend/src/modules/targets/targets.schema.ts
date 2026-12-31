import { z } from 'zod';

export const listTargetsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const targetIdParamSchema = z.object({
  id: z.string().uuid('Target id must be a valid UUID'),
});

export const createTargetSchema = z
  .object({
    metric: z.string().trim().min(1, 'Metric is required').max(120),
    baselineYear: z.coerce.number().int().min(1900).max(new Date().getFullYear() + 50),
    baselineValue: z.coerce.number().positive('Baseline value must be greater than zero'),
    reductionPercent: z.coerce.number().min(0).max(100),
    deadline: z.coerce.date(),
  })
  .refine((data) => data.deadline > new Date(data.baselineYear, 0, 1), {
    message: 'deadline must be after the baseline year',
  });

export const updateTargetSchema = z
  .object({
    metric: z.string().trim().min(1).max(120).optional(),
    baselineYear: z.coerce.number().int().min(1900).max(new Date().getFullYear() + 50).optional(),
    baselineValue: z.coerce.number().positive().optional(),
    reductionPercent: z.coerce.number().min(0).max(100).optional(),
    deadline: z.coerce.date().optional(),
  })
  .refine(
    (data) =>
      data.metric !== undefined ||
      data.baselineYear !== undefined ||
      data.baselineValue !== undefined ||
      data.reductionPercent !== undefined ||
      data.deadline !== undefined,
    {
      message: 'At least one field must be provided',
    }
  );

export type ListTargetsQuery = z.infer<typeof listTargetsQuerySchema>;
export type CreateTargetInput = z.infer<typeof createTargetSchema>;
export type UpdateTargetInput = z.infer<typeof updateTargetSchema>;
