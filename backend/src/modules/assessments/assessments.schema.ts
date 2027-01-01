import { z } from 'zod';

export const listAssessmentsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const assessmentIdParamSchema = z.object({
  id: z.string().uuid('Assessment id must be a valid UUID'),
});

const answerValueSchema = z.number().int().min(0);

export const createAssessmentSchema = z.object({
  templateId: z.string().uuid('templateId must be a valid UUID'),
  answers: z.record(z.string(), answerValueSchema),
});

export const updateAssessmentSchema = z
  .object({
    answers: z.record(z.string(), answerValueSchema).optional(),
  })
  .refine((data) => data.answers !== undefined, {
    message: 'At least one field must be provided',
  });

export type ListAssessmentsQuery = z.infer<typeof listAssessmentsQuerySchema>;
export type CreateAssessmentInput = z.infer<typeof createAssessmentSchema>;
export type UpdateAssessmentInput = z.infer<typeof updateAssessmentSchema>;
