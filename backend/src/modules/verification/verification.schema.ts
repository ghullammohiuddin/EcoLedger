import { VerificationDecision } from '@prisma/client';
import { z } from 'zod';

export const listQueueQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const consumptionRecordIdParamSchema = z.object({
  consumptionRecordId: z.string().uuid('Consumption record id must be a valid UUID'),
});

export const verifyRecordSchema = z
  .object({
    decision: z.nativeEnum(VerificationDecision),
    comment: z.string().trim().max(1000, 'Comment must be 1000 characters or fewer').optional(),
  })
  .refine(
    (data) =>
      data.decision !== VerificationDecision.REJECTED ||
      (typeof data.comment === 'string' && data.comment.length > 0),
    {
      message: 'A comment is required when rejecting a consumption record',
      path: ['comment'],
    }
  );

export type ListQueueQuery = z.infer<typeof listQueueQuerySchema>;
export type VerifyRecordInput = z.infer<typeof verifyRecordSchema>;
