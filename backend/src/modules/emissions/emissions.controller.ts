import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../lib/app-error';
import { sendSuccess } from '../../lib/response';
import { CalculatePreviewInput, EmissionsSummaryQuery } from './emissions.schema';
import * as emissionsService from './emissions.service';

function getScopedOrganizationId(req: Request): string {
  const organizationId = req.user?.organizationId;
  if (!organizationId) {
    throw new AppError(
      'RBAC_TENANT_ISOLATION',
      'Tenant isolation: organizationId required from token',
      403
    );
  }
  return organizationId;
}

export async function calculate(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const organizationId = getScopedOrganizationId(req);
    const result = await emissionsService.previewEmissionsCalculation(
      organizationId,
      req.body as CalculatePreviewInput
    );
    sendSuccess(res, result, 200);
  } catch (error) {
    next(error);
  }
}

export async function summary(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const organizationId = getScopedOrganizationId(req);
    const query = req.query as unknown as EmissionsSummaryQuery;
    const result = await emissionsService.getEmissionsSummary(organizationId, query);
    sendSuccess(res, result, 200);
  } catch (error) {
    next(error);
  }
}
