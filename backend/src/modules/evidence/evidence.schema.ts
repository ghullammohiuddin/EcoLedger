import { z } from 'zod';

export const consumptionRecordIdParamSchema = z.object({
  id: z.string().uuid('Consumption record id must be a valid UUID'),
});

export const deleteEvidenceParamsSchema = z.object({
  id: z.string().uuid('Consumption record id must be a valid UUID'),
  evidenceId: z.string().uuid('Evidence id must be a valid UUID'),
});

export const listEvidenceQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type ListEvidenceQuery = z.infer<typeof listEvidenceQuerySchema>;

export const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'application/pdf'] as const;
export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

export function isAllowedFileType(mimetype: string): boolean {
  return (ALLOWED_MIME_TYPES as readonly string[]).includes(mimetype);
}
