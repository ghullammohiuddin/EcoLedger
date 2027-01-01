import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../../app';
import { Role, signAccessToken } from '../auth/auth.jwt';

const prismaMock = vi.hoisted(() => ({
  assessment: {
    findMany: vi.fn(),
    count: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
  assessmentTemplate: {
    findFirst: vi.fn(),
  },
  auditLog: {
    create: vi.fn().mockResolvedValue({}),
  },
  notification: {
    create: vi.fn().mockResolvedValue({ id: 'notif-1' }),
  },
}));

vi.mock('../../lib/prisma', () => ({
  prisma: prismaMock,
}));

const ORG_A_ID = '11111111-1111-4111-8111-111111111111';
const SUPPLIER_ID = '66666666-6666-4666-8666-666666666666';
const TEMPLATE_ID = '99999999-9999-4999-8999-999999999999';
const ASSESSMENT_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

const TEMPLATE = {
  id: TEMPLATE_ID,
  name: 'Supplier Sustainability Self-Assessment',
  questions: [
    {
      id: 'q1',
      text: 'How many years has this supplier been in operation?',
      options: ['Less than 1 year', '1 to 3 years', '3 to 5 years', 'More than 5 years'],
    },
    {
      id: 'q2',
      text: 'Does the supplier track its energy consumption?',
      options: ['No', 'Partially', 'Fully'],
    },
  ],
  isActive: true,
};

const VALID_ANSWERS = { q1: 3, q2: 2 };

function tokenFor(role: Role, organizationId?: string, id?: string) {
  return signAccessToken({
    id: id ?? 'user-1',
    email: 'user@ecoledger.test',
    role,
    organizationId,
  });
}

describe('Assessments API (/api/v1/assessments)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/assessments');
    expect(res.status).toBe(401);
  });

  it('forbids non-supplier roles from creating an assessment (403)', async () => {
    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .post('/api/v1/assessments')
      .set('Authorization', `Bearer ${token}`)
      .send({ templateId: TEMPLATE_ID, answers: VALID_ANSWERS });

    expect(res.status).toBe(403);
    expect(prismaMock.assessment.create).not.toHaveBeenCalled();
  });

  it('creates a DRAFT assessment for the caller (supplier)', async () => {
    const created = {
      id: ASSESSMENT_ID,
      organizationId: ORG_A_ID,
      supplierId: SUPPLIER_ID,
      templateId: TEMPLATE_ID,
      answers: VALID_ANSWERS,
      status: 'DRAFT',
      score: null,
    };
    prismaMock.assessmentTemplate.findFirst.mockResolvedValue(TEMPLATE);
    prismaMock.assessment.create.mockResolvedValue(created);

    const token = tokenFor(Role.SUPPLIER, ORG_A_ID, SUPPLIER_ID);
    const res = await request(app)
      .post('/api/v1/assessments')
      .set('Authorization', `Bearer ${token}`)
      .send({ templateId: TEMPLATE_ID, answers: VALID_ANSWERS });

    expect(res.status).toBe(201);
    expect(res.body.data).toEqual(created);
    expect(prismaMock.assessment.create).toHaveBeenCalledWith({
      data: {
        organizationId: ORG_A_ID,
        supplierId: SUPPLIER_ID,
        templateId: TEMPLATE_ID,
        answers: VALID_ANSWERS,
        status: 'DRAFT',
      },
    });
  });

  it('rejects answers with an unknown question id (400)', async () => {
    prismaMock.assessmentTemplate.findFirst.mockResolvedValue(TEMPLATE);

    const token = tokenFor(Role.SUPPLIER, ORG_A_ID, SUPPLIER_ID);
    const res = await request(app)
      .post('/api/v1/assessments')
      .set('Authorization', `Bearer ${token}`)
      .send({ templateId: TEMPLATE_ID, answers: { q1: 3 } });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('ANSWERS_INCOMPLETE');
    expect(prismaMock.assessment.create).not.toHaveBeenCalled();
  });

  it('rejects answers with an out-of-range option index (400)', async () => {
    prismaMock.assessmentTemplate.findFirst.mockResolvedValue(TEMPLATE);

    const token = tokenFor(Role.SUPPLIER, ORG_A_ID, SUPPLIER_ID);
    const res = await request(app)
      .post('/api/v1/assessments')
      .set('Authorization', `Bearer ${token}`)
      .send({ templateId: TEMPLATE_ID, answers: { q1: 99, q2: 2 } });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('ANSWERS_INVALID');
    expect(prismaMock.assessment.create).not.toHaveBeenCalled();
  });

  it('returns 404 when the template does not exist or is inactive', async () => {
    prismaMock.assessmentTemplate.findFirst.mockResolvedValue(null);

    const token = tokenFor(Role.SUPPLIER, ORG_A_ID, SUPPLIER_ID);
    const res = await request(app)
      .post('/api/v1/assessments')
      .set('Authorization', `Bearer ${token}`)
      .send({ templateId: TEMPLATE_ID, answers: VALID_ANSWERS });

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('TEMPLATE_NOT_FOUND');
    expect(prismaMock.assessment.create).not.toHaveBeenCalled();
  });

  it('lists assessments scoped by organizationId; suppliers see only their own', async () => {
    const items = [
      {
        id: ASSESSMENT_ID,
        organizationId: ORG_A_ID,
        supplierId: SUPPLIER_ID,
        templateId: TEMPLATE_ID,
        answers: VALID_ANSWERS,
        status: 'SUBMITTED',
        score: 2,
      },
    ];
    prismaMock.assessment.findMany.mockResolvedValue(items);
    prismaMock.assessment.count.mockResolvedValue(1);

    // Supplier token: only own assessments.
    const supplierToken = tokenFor(Role.SUPPLIER, ORG_A_ID, SUPPLIER_ID);
    const resSupplier = await request(app)
      .get('/api/v1/assessments?page=1&limit=20')
      .set('Authorization', `Bearer ${supplierToken}`);

    expect(resSupplier.status).toBe(200);
    expect(prismaMock.assessment.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { organizationId: ORG_A_ID, supplierId: SUPPLIER_ID },
      })
    );

    // Auditor token: sees the organization's assessments.
    prismaMock.assessment.findMany.mockClear();
    prismaMock.assessment.count.mockClear();
    const auditorToken = tokenFor(Role.AUDITOR, ORG_A_ID);
    const resAuditor = await request(app)
      .get('/api/v1/assessments?page=1&limit=20')
      .set('Authorization', `Bearer ${auditorToken}`);

    expect(resAuditor.status).toBe(200);
    expect(prismaMock.assessment.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { organizationId: ORG_A_ID },
      })
    );
  });

  it('updates a DRAFT assessment answers', async () => {
    const existing = {
      id: ASSESSMENT_ID,
      organizationId: ORG_A_ID,
      supplierId: SUPPLIER_ID,
      templateId: TEMPLATE_ID,
      answers: VALID_ANSWERS,
      status: 'DRAFT',
    };
    const updated = { ...existing, answers: { q1: 0, q2: 0 } };
    prismaMock.assessment.findFirst.mockResolvedValue(existing);
    prismaMock.assessmentTemplate.findFirst.mockResolvedValue(TEMPLATE);
    prismaMock.assessment.update.mockResolvedValue(updated);

    const token = tokenFor(Role.SUPPLIER, ORG_A_ID, SUPPLIER_ID);
    const res = await request(app)
      .patch(`/api/v1/assessments/${ASSESSMENT_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ answers: { q1: 0, q2: 0 } });

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual(updated);
    expect(prismaMock.assessment.update).toHaveBeenCalledWith({
      where: { id: ASSESSMENT_ID },
      data: { answers: { q1: 0, q2: 0 } },
    });
  });

  it('rejects updating a SUBMITTED assessment (409)', async () => {
    const existing = {
      id: ASSESSMENT_ID,
      organizationId: ORG_A_ID,
      supplierId: SUPPLIER_ID,
      templateId: TEMPLATE_ID,
      answers: VALID_ANSWERS,
      status: 'SUBMITTED',
    };
    prismaMock.assessment.findFirst.mockResolvedValue(existing);

    const token = tokenFor(Role.SUPPLIER, ORG_A_ID, SUPPLIER_ID);
    const res = await request(app)
      .patch(`/api/v1/assessments/${ASSESSMENT_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ answers: { q1: 0, q2: 0 } });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('INVALID_STATUS_TRANSITION');
    expect(prismaMock.assessment.update).not.toHaveBeenCalled();
  });

  it('submits a DRAFT assessment, computes the score and notifies the supplier', async () => {
    const existing = {
      id: ASSESSMENT_ID,
      organizationId: ORG_A_ID,
      supplierId: SUPPLIER_ID,
      templateId: TEMPLATE_ID,
      answers: VALID_ANSWERS,
      status: 'DRAFT',
      score: null,
    };
    const submitted = { ...existing, status: 'SUBMITTED', submittedAt: new Date(), score: 2 };
    prismaMock.assessment.findFirst.mockResolvedValue(existing);
    prismaMock.assessment.update.mockResolvedValue(submitted);

    const token = tokenFor(Role.SUPPLIER, ORG_A_ID, SUPPLIER_ID);
    const res = await request(app)
      .post(`/api/v1/assessments/${ASSESSMENT_ID}/submit`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ ...submitted, submittedAt: submitted.submittedAt.toISOString() });
    expect(prismaMock.assessment.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: ASSESSMENT_ID },
        data: expect.objectContaining({ status: 'SUBMITTED', score: 2 }),
      })
    );
    expect(prismaMock.notification.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: SUPPLIER_ID,
          type: 'ASSESSMENT_SUBMITTED',
        }),
      })
    );
  });

  it('forbids submitting an assessment owned by another supplier (403)', async () => {
    const existing = {
      id: ASSESSMENT_ID,
      organizationId: ORG_A_ID,
      supplierId: 'bbbbbbbbbbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
      templateId: TEMPLATE_ID,
      answers: VALID_ANSWERS,
      status: 'DRAFT',
    };
    prismaMock.assessment.findFirst.mockResolvedValue(existing);

    const token = tokenFor(Role.SUPPLIER, ORG_A_ID, 'cccccccccccccccc-cccc-4ccc-8ccc-cccccccccccc');
    const res = await request(app)
      .post(`/api/v1/assessments/${ASSESSMENT_ID}/submit`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
    expect(prismaMock.assessment.update).not.toHaveBeenCalled();
  });

  it('allows a Sustainability Manager to review a SUBMITTED assessment', async () => {
    const existing = {
      id: ASSESSMENT_ID,
      organizationId: ORG_A_ID,
      supplierId: SUPPLIER_ID,
      templateId: TEMPLATE_ID,
      answers: VALID_ANSWERS,
      status: 'SUBMITTED',
      score: 2,
    };
    const reviewed = { ...existing, status: 'REVIEWED', reviewedById: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd' };
    prismaMock.assessment.findFirst.mockResolvedValue(existing);
    prismaMock.assessment.update.mockResolvedValue(reviewed);

    const token = tokenFor(Role.SUSTAINABILITY_MANAGER, ORG_A_ID, 'dddddddd-dddd-4ddd-8ddd-dddddddddddd');
    const res = await request(app)
      .post(`/api/v1/assessments/${ASSESSMENT_ID}/review`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual(reviewed);
    expect(prismaMock.assessment.update).toHaveBeenCalledWith({
      where: { id: ASSESSMENT_ID },
      data: {
        status: 'REVIEWED',
        reviewedById: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
      },
    });
  });

  it('rejects reviewing a DRAFT assessment (409)', async () => {
    const existing = {
      id: ASSESSMENT_ID,
      organizationId: ORG_A_ID,
      supplierId: SUPPLIER_ID,
      templateId: TEMPLATE_ID,
      answers: VALID_ANSWERS,
      status: 'DRAFT',
    };
    prismaMock.assessment.findFirst.mockResolvedValue(existing);

    const token = tokenFor(Role.SUSTAINABILITY_MANAGER, ORG_A_ID);
    const res = await request(app)
      .post(`/api/v1/assessments/${ASSESSMENT_ID}/review`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('INVALID_STATUS_TRANSITION');
    expect(prismaMock.assessment.update).not.toHaveBeenCalled();
  });
});
