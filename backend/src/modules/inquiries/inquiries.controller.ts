import { NextFunction, Request, Response } from 'express';
import { auditLog } from '../../lib/audit';
import { sendSuccess } from '../../lib/response';
import { CreateInquiryInput, ListInquiriesQuery } from './inquiries.schema';
import * as inquiriesService from './inquiries.service';

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const inquiry = await inquiriesService.createInquiry(req.body as CreateInquiryInput);
    await auditLog({
      action: 'CREATE',
      entity: 'Inquiry',
      entityId: inquiry.id,
      meta: { type: inquiry.type, email: inquiry.email, company: inquiry.company ?? null },
    });
    sendSuccess(res, inquiry, 201);
  } catch (error) {
    next(error);
  }
}

export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const query = req.query as unknown as ListInquiriesQuery;
    const { items, meta } = await inquiriesService.listInquiries(query);
    sendSuccess(res, items, 200, meta);
  } catch (error) {
    next(error);
  }
}

export async function getOne(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const inquiry = await inquiriesService.getInquiryById(req.params.id);
    sendSuccess(res, inquiry, 200);
  } catch (error) {
    next(error);
  }
}
