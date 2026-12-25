import { NextFunction, Request, Response } from 'express';
import { AppError } from '../lib/app-error';

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new AppError('NOT_FOUND', `Route not found: ${req.method} ${req.originalUrl}`, 404));
}
