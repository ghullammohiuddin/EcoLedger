import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../lib/app-error';
import { sendSuccess } from '../../lib/response';
import * as notificationsService from './notifications.service';

export async function list(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      throw new AppError('AUTH_REQUIRED', 'Authentication required', 401);
    }
    const notifications = await notificationsService.listForUser(userId);
    sendSuccess(res, notifications, 200);
  } catch (error) {
    next(error);
  }
}

export async function markAsRead(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      throw new AppError('AUTH_REQUIRED', 'Authentication required', 401);
    }
    const { id } = req.params;
    await notificationsService.markAsRead(userId, id);
    res.status(200).send();
  } catch (error) {
    next(error);
  }
}
