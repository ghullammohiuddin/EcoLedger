import { NextFunction, Request, Response } from 'express';
import { sendSuccess } from '../../lib/response';
import * as templatesService from './assessment-templates.service';

export async function listActive(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const templates = await templatesService.listActiveTemplates();
    sendSuccess(res, templates, 200);
  } catch (error) {
    next(error);
  }
}
