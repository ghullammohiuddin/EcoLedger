import { prisma } from './prisma';
import { getSocketServer } from './socket';
import { NotificationType } from '@prisma/client';
import type { Prisma } from '@prisma/client';

export interface NotifyInput {
  userId: string;
  type: NotificationType;
  message: string;
  meta?: Record<string, unknown>;
}

/**
 * Saves a Notification for the user and emits it over Socket.IO.
 * If the Socket.IO server is not initialized (e.g. tests), the
 * notification is still saved.
 */
export async function notify(input: NotifyInput) {
  const notification = await prisma.notification.create({
    data: {
      userId: input.userId,
      type: input.type,
      message: input.message,
      ...(input.meta ? { meta: input.meta as Prisma.InputJsonValue } : {}),
    },
  });

  try {
    const io = getSocketServer();
    io.to(`user:${input.userId}`).emit('notification', notification);
  } catch {
    // Socket.IO server not initialized (unit tests) — the Notification row is enough.
  }

  return notification;
}
