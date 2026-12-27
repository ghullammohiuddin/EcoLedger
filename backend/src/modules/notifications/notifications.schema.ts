import { z } from 'zod';

export const notificationIdParamSchema = z.object({
  id: z.string().uuid('Notification id must be a valid UUID'),
});

export type NotificationIdParam = z.infer<typeof notificationIdParamSchema>;
