import { NextFunction, Request, Response } from 'express';
import { NotificationType } from '@prisma/client';
import { AppError } from '../../lib/app-error';
import { auditLog } from '../../lib/audit';
import { notify } from '../../lib/notify';
import { sendSuccess } from '../../lib/response';
import { Role } from '../auth/auth.jwt';
import {
  CreateAssessmentInput,
  ListAssessmentsQuery,
  UpdateAssessmentInput,
} from './assessments.schema';
import * as assessmentsService from './assessments.service';

function getCallerContext(req: Request): {
  organizationId: string;
  callerId: string;
  callerRole: Role;
} {
  const organizationId = req.user?.organizationId;
  const callerId = req.user?.id;
  const callerRole = req.user?.role;

  if (!organizationId || !callerId || !callerRole) {
    throw new AppError(
      'RBAC_TENANT_ISOLATION',
      'Tenant isolation: organizationId, user id and role required from token',
      403
    );
  }

  return { organizationId, callerId, callerRole };
}

export async function list(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { organizationId, callerId, callerRole } = getCallerContext(req);
    const query = req.query as unknown as ListAssessmentsQuery;
    const { items, meta } = await assessmentsService.listAssessments(
      organizationId,
      callerId,
      callerRole,
      query
    );
    sendSuccess(res, items, 200, meta);
  } catch (error) {
    next(error);
  }
}

export async function create(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { organizationId, callerId } = getCallerContext(req);
    const input = req.body as CreateAssessmentInput;
    const assessment = await assessmentsService.createAssessment(
      organizationId,
      callerId,
      input
    );
    await auditLog({
      userId: callerId,
      organizationId,
      action: 'CREATE',
      entity: 'Assessment',
      entityId: assessment.id,
      meta: { templateId: input.templateId },
    });
    sendSuccess(res, assessment, 201);
  } catch (error) {
    next(error);
  }
}

export async function update(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { organizationId, callerId } = getCallerContext(req);
    const input = req.body as UpdateAssessmentInput;
    const assessment = await assessmentsService.updateAssessment(
      organizationId,
      req.params.id,
      input
    );
    await auditLog({
      userId: callerId,
      organizationId,
      action: 'UPDATE',
      entity: 'Assessment',
      entityId: assessment.id,
      meta: input,
    });
    sendSuccess(res, assessment, 200);
  } catch (error) {
    next(error);
  }
}

export async function submit(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { organizationId, callerId } = getCallerContext(req);
    const assessment = await assessmentsService.submitAssessment(
      organizationId,
      callerId,
      req.params.id
    );
    await auditLog({
      userId: callerId,
      organizationId,
      action: 'SUBMIT',
      entity: 'Assessment',
      entityId: assessment.id,
      meta: { score: assessment.score ?? null },
    });
    await notify({
      userId: assessment.supplierId,
      type: NotificationType.ASSESSMENT_SUBMITTED,
      message: 'Your assessment has been submitted.',
      meta: { assessmentId: assessment.id },
    });
    sendSuccess(res, assessment, 200);
  } catch (error) {
    next(error);
  }
}

export async function review(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { organizationId } = getCallerContext(req);
    const reviewerId = req.user?.id;
    if (!reviewerId) {
      throw new AppError(
        'RBAC_TENANT_ISOLATION',
        'Tenant isolation: user id required from token',
        403
      );
    }
    const assessment = await assessmentsService.reviewAssessment(
      organizationId,
      reviewerId,
      req.params.id
    );
    await auditLog({
      userId: reviewerId,
      organizationId,
      action: 'REVIEW',
      entity: 'Assessment',
      entityId: assessment.id,
    });
    sendSuccess(res, assessment, 200);
  } catch (error) {
    next(error);
  }
}
