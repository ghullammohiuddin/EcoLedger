import { z } from 'zod';

export const listAuditLogsQuerySchema = z
  .object({
    userId: z.string().uuid().optional(),
    action: z.string().trim().min(1).max(120).optional(),
    from: z.string().optional(),
    to: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.from && Number.isNaN(Date.parse(data.from))) return false;
      if (data.to && Number.isNaN(Date.parse(data.to))) return false;
      return true;
    },
    { message: 'from/to must be valid ISO 8601 dates' }
  );

export type ListAuditLogsQuery = z.infer<typeof listAuditLogsQuerySchema>;
