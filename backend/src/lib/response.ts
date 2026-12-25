import { Response } from 'express';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  status = 200,
  meta?: PaginationMeta
): Response {
  if (meta) {
    return res.status(status).json({ success: true, data, meta });
  }
  return res.status(status).json({ success: true, data });
}
