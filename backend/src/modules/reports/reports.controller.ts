import { NextFunction, Request, Response } from 'express';
import { sendSuccess } from '../../lib/response';
import { ListPublicReportsQuery } from './reports.schema';
import * as reportsService from './reports.service';

export async function listPublic(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const query = req.query as unknown as ListPublicReportsQuery;
    const { items, meta } = await reportsService.listPublicReports(query);
    sendSuccess(res, items, 200, meta);
  } catch (error) {
    next(error);
  }
}

export async function getOnePublic(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const report = await reportsService.getPublicReportById(req.params.id);
    sendSuccess(res, report, 200);
  } catch (error) {
    next(error);
  }
}
