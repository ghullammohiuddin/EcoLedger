import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../lib/app-error';
import { auditLog } from '../../lib/audit';
import { sendSuccess } from '../../lib/response';
import {
  CreateConsumptionInput,
  ListConsumptionQuery,
  UpdateConsumptionInput,
} from './consumption.schema';
import * as consumptionService from './consumption.service';

function getCallerContext(req: Request) {
  if (!req.user?.organizationId) {
    throw new AppError(
      'RBAC_TENANT_ISOLATION',
      'Tenant isolation: organizationId required from token',
      403
    );
  }
  return {
    id: req.user.id,
    role: req.user.role,
    organizationId: req.user.organizationId,
  };
}

export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const caller = getCallerContext(req);
    const query = req.query as unknown as ListConsumptionQuery;
    const { items, meta } = await consumptionService.listConsumptionRecords(caller, query);
    sendSuccess(res, items, 200, meta);
  } catch (error) {
    next(error);
  }
}

export async function getOne(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const caller = getCallerContext(req);
    const record = await consumptionService.getConsumptionRecordById(caller, req.params.id);
    sendSuccess(res, record, 200);
  } catch (error) {
    next(error);
  }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const caller = getCallerContext(req);
    const record = await consumptionService.createConsumptionRecord(
      caller,
      req.body as CreateConsumptionInput
    );
    await auditLog({
      userId: caller.id,
      organizationId: caller.organizationId,
      action: 'CREATE',
      entity: 'ConsumptionRecord',
      entityId: record.id,
      meta: {
        resourceType: record.resourceType,
        quantity: Number(record.quantity),
        unit: record.unit,
      },
    });
    sendSuccess(res, record, 201);
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const caller = getCallerContext(req);
    const record = await consumptionService.updateConsumptionRecord(
      caller,
      req.params.id,
      req.body as UpdateConsumptionInput
    );
    await auditLog({
      userId: caller.id,
      organizationId: caller.organizationId,
      action: 'UPDATE',
      entity: 'ConsumptionRecord',
      entityId: record.id,
      meta: {
        resourceType: record.resourceType,
        quantity: Number(record.quantity),
        unit: record.unit,
        status: record.status,
      },
    });
    sendSuccess(res, record, 200);
  } catch (error) {
    next(error);
  }
}

export async function submit(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const caller = getCallerContext(req);
    const record = await consumptionService.submitConsumptionRecord(caller, req.params.id);
    await auditLog({
      userId: caller.id,
      organizationId: caller.organizationId,
      action: 'SUBMIT',
      entity: 'ConsumptionRecord',
      entityId: record.id,
    });
    sendSuccess(res, record, 200);
  } catch (error) {
    next(error);
  }
}
