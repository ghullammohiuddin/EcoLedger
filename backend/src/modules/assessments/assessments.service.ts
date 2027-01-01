import { Prisma } from '@prisma/client';
import { AppError } from '../../lib/app-error';
import { prisma } from '../../lib/prisma';
import { Role } from '../auth/auth.jwt';
import { computeAssessmentScore, ScorableTemplate } from './assessment.calculator';
import {
  CreateAssessmentInput,
  ListAssessmentsQuery,
  UpdateAssessmentInput,
} from './assessments.schema';

function assertCompleteValidAnswers(
  template: ScorableTemplate,
  answers: Record<string, number>
): void {
  const questions = template.questions;
  const questionIds = new Set(questions.map((question) => question.id));

  for (const key of Object.keys(answers)) {
    if (!questionIds.has(key)) {
      throw new AppError(
        'ANSWERS_INVALID',
        `Unknown question id: ${key}`,
        400
      );
    }
  }

  const missing = questions
    .filter((question) => !(question.id in answers))
    .map((question) => question.id);
  if (missing.length > 0) {
    throw new AppError(
      'ANSWERS_INCOMPLETE',
      `Missing answers for questions: ${missing.join(', ')}`,
      400
    );
  }

  for (const [key, value] of Object.entries(answers)) {
    const question = questions.find((candidate) => candidate.id === key)!;
    if (!Number.isInteger(value) || value < 0 || value >= question.options.length) {
      throw new AppError(
        'ANSWERS_INVALID',
        `Invalid answer for question ${key}`,
        400
      );
    }
  }
}

async function loadTemplate(templateId: string): Promise<ScorableTemplate> {
  const template = await prisma.assessmentTemplate.findFirst({
    where: { id: templateId, isActive: true },
  });

  if (!template) {
    throw new AppError('TEMPLATE_NOT_FOUND', 'Assessment template not found', 404);
  }

  return template as unknown as ScorableTemplate;
}

async function getScopedAssessment(organizationId: string, id: string) {
  return prisma.assessment.findFirst({
    where: { id, organizationId },
    include: {
      supplier: { select: { id: true, name: true } },
    },
  });
}

/**
 * Lists assessments scoped to the caller's organizationId.
 * Suppliers only see their own assessments; other roles see the
 * organization's assessments.
 */
export async function listAssessments(
  organizationId: string,
  callerId: string,
  callerRole: Role,
  query: ListAssessmentsQuery
) {
  const { page, limit } = query;
  const skip = (page - 1) * limit;

  const where: Prisma.AssessmentWhereInput = {
    organizationId,
  };

  if (callerRole === Role.SUPPLIER) {
    where.supplierId = callerId;
  }

  const [items, total] = await Promise.all([
    prisma.assessment.findMany({
      where,
      include: {
        supplier: { select: { id: true, name: true } },
      },
      orderBy: { updatedAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.assessment.count({ where }),
  ]);

  return {
    items,
    meta: { page, limit, total },
  };
}

/**
 * Creates a new DRAFT assessment for the caller (supplier).
 * The caller must be a SUPPLIER (enforced by route role check).
 */
export async function createAssessment(
  organizationId: string,
  callerId: string,
  input: CreateAssessmentInput
) {
  const template = await loadTemplate(input.templateId);
  assertCompleteValidAnswers(template, input.answers);

  return prisma.assessment.create({
    data: {
      organizationId,
      supplierId: callerId,
      templateId: input.templateId,
      answers: input.answers,
      status: 'DRAFT',
    },
  });
}

/**
 * Updates the answers of a DRAFT assessment.
 * The caller must be the owning supplier and the assessment must be DRAFT.
 */
export async function updateAssessment(
  organizationId: string,
  id: string,
  input: UpdateAssessmentInput
) {
  const assessment = await getScopedAssessment(organizationId, id);
  if (!assessment) {
    throw new AppError('NOT_FOUND', 'Assessment not found', 404);
  }

  if (assessment.status !== 'DRAFT') {
    throw new AppError(
      'INVALID_STATUS_TRANSITION',
      'Only DRAFT assessments can be updated',
      409
    );
  }

  const template = await loadTemplate(assessment.templateId);
  if (input.answers !== undefined) {
    assertCompleteValidAnswers(template, input.answers);
  }

  return prisma.assessment.update({
    where: { id },
    data: {
      ...(input.answers !== undefined ? { answers: input.answers } : {}),
    },
  });
}

/**
 * Submits a DRAFT assessment (supplier only, must own it).
 * Computes and stores the total score from the answers.
 */
export async function submitAssessment(
  organizationId: string,
  callerId: string,
  id: string
) {
  const assessment = await getScopedAssessment(organizationId, id);
  if (!assessment) {
    throw new AppError('NOT_FOUND', 'Assessment not found', 404);
  }

  if (assessment.supplierId !== callerId) {
    throw new AppError(
      'FORBIDDEN',
      'You can only submit your own assessment',
      403
    );
  }

  if (assessment.status !== 'DRAFT') {
    throw new AppError(
      'INVALID_STATUS_TRANSITION',
      'Only DRAFT assessments can be submitted',
      409
    );
  }

  const template = await loadTemplate(assessment.templateId);
  const score = computeAssessmentScore(
    template,
    assessment.answers as unknown as Record<string, number>
  );

  return prisma.assessment.update({
    where: { id },
    data: {
      status: 'SUBMITTED',
      submittedAt: new Date(),
      score,
    },
    include: {
      supplier: { select: { id: true, name: true } },
    },
  });
}

/**
 * Reviews a SUBMITTED assessment (Sustainability Manager, Org Admin or
 * Platform Admin). Stores the reviewer and moves the status to REVIEWED.
 */
export async function reviewAssessment(
  organizationId: string,
  reviewerId: string,
  id: string
) {
  const assessment = await getScopedAssessment(organizationId, id);
  if (!assessment) {
    throw new AppError('NOT_FOUND', 'Assessment not found', 404);
  }

  if (assessment.status !== 'SUBMITTED') {
    throw new AppError(
      'INVALID_STATUS_TRANSITION',
      'Only SUBMITTED assessments can be reviewed',
      409
    );
  }

  return prisma.assessment.update({
    where: { id },
    data: {
      status: 'REVIEWED',
      reviewedById: reviewerId,
    },
  });
}
