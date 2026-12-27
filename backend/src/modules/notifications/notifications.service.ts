import { AppError } from '../../lib/app-error';
import { prisma } from '../../lib/prisma';

/**
 * Lists the current user's notifications, newest first.
 */
export async function listForUser(userId: string) {
  return prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });
}

/**
 * Marks a notification as read. Only the owner may do this.
 */
export async function markAsRead(userId: string, id: string) {
  const updated = await prisma.notification.updateMany({
    where: { id, userId },
    data: { readAt: new Date() },
  });

  if (updated.count === 0) {
    throw new AppError('NOT_FOUND', 'Notification not found', 404);
  }

  return updated;
}
