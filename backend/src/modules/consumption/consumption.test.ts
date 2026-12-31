import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../../app';
import { Role, signAccessToken } from '../auth/auth.jwt';

const prismaMock = vi.hoisted(() => ({
  user: {
    findFirst: vi.fn(),
    findMany: vi.fn(),
  },
  branch: {
    findFirst: vi.fn(),
  },
  department: {
    findFirst: vi.fn(),
  },
  emissionFactor: {
    findFirst: vi.fn(),
  },
  consumptionRecord: {
    findMany: vi.fn(),
    count: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
  emissionRecord: {
    create: vi.fn(),
    upsert: vi.fn(),
  },
  notification: {
    create: vi.fn().mockResolvedValue({}),
  },
  auditLog: {
    create: vi.fn().mockResolvedValue({}),
  },
}));

vi.mock('../../lib/prisma', () => ({
  prisma: prismaMock,
}));

const ORG_A_ID = '11111111-1111-4111-8111-111111111111';
const BRANCH_ID = '33333333-3333-4333-8333-333333333333';
const DEPT_A_ID = '44444444-4444-4444-8444-444444444444';
const DEPT_B_ID = '44444444-4444-4444-8444-444444444445';
const REC_ID = '66666666-6666-4666-8666-666666666666';

const ELEC_FACTOR = {
  id: 'factor-elec',
  organizationId: null,
  resourceType: 'ELECTRICITY',
  unit: 'kWh',
  kgCO2ePerUnit: '0.45',
  scope: 'SCOPE_2',
  sourceLabel: 'Sample (demo data)',
  validFrom: new Date('2026-01-01T00:00:00.000Z'),
};

function tokenFor(role: Role, organizationId?: string) {
  return signAccessToken({
    id: 'user-1',
    email: 'user@ecoledger.test',
    role,
    organizationId,
  });
}

describe('Consumption Records API (/api/v1/consumption-records)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('forbids auditors from creating consumption records (403)', async () => {
    const token = tokenFor(Role.AUDITOR, ORG_A_ID);
    const res = await request(app)
      .post('/api/v1/consumption-records')
      .set('Authorization', `Bearer ${token}`)
      .send({
        resourceType: 'ELECTRICITY',
        quantity: 500,
        unit: 'kWh',
        periodStart: '2026-04-01',
        periodEnd: '2026-04-30',
      });
    expect(res.status).toBe(403);
  });

  it('restricts DEPT_MANAGER list queries to their own department', async () => {
    prismaMock.user.findFirst.mockResolvedValue({
      departmentId: DEPT_A_ID,
      branchId: BRANCH_ID,
    });
    prismaMock.consumptionRecord.findMany.mockResolvedValue([]);
    prismaMock.consumptionRecord.count.mockResolvedValue(0);

    const token = tokenFor(Role.DEPT_MANAGER, ORG_A_ID);
    const res = await request(app)
      .get(`/api/v1/consumption-records?departmentId=${DEPT_B_ID}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(prismaMock.consumptionRecord.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          organizationId: ORG_A_ID,
          departmentId: DEPT_A_ID,
        }),
      })
    );
  });

  it('creates a DRAFT record and stores an immutable EmissionRecord snapshot', async () => {
    prismaMock.user.findFirst.mockResolvedValue({
      departmentId: DEPT_A_ID,
      branchId: BRANCH_ID,
    });
    prismaMock.branch.findFirst.mockResolvedValue({ id: BRANCH_ID, organizationId: ORG_A_ID });
    prismaMock.department.findFirst.mockResolvedValue({
      id: DEPT_A_ID,
      organizationId: ORG_A_ID,
      branchId: BRANCH_ID,
    });
    prismaMock.consumptionRecord.findMany.mockResolvedValue([]);
    prismaMock.emissionFactor.findFirst
      .mockResolvedValueOnce(null) // no org override
      .mockResolvedValueOnce(ELEC_FACTOR); // global default
    prismaMock.consumptionRecord.create.mockResolvedValue({
      id: REC_ID,
      organizationId: ORG_A_ID,
      branchId: BRANCH_ID,
      departmentId: DEPT_A_ID,
      resourceType: 'ELECTRICITY',
      quantity: '1000',
      unit: 'kWh',
      status: 'DRAFT',
    });
    prismaMock.emissionRecord.create.mockResolvedValue({
      id: 'em-1',
      consumptionRecordId: REC_ID,
      kgCO2e: '450',
      scope: 'SCOPE_2',
    });

    const token = tokenFor(Role.DEPT_MANAGER, ORG_A_ID);
    const res = await request(app)
      .post('/api/v1/consumption-records')
      .set('Authorization', `Bearer ${token}`)
      .send({
        resourceType: 'ELECTRICITY',
        quantity: 1000,
        unit: 'kWh',
        periodStart: '2026-04-01',
        periodEnd: '2026-04-30',
      });

    expect(res.status).toBe(201);
    expect(prismaMock.emissionRecord.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          consumptionRecordId: REC_ID,
          kgCO2e: '450',
          scope: 'SCOPE_2',
        }),
      })
    );
  });

  it('rejects a new record whose period overlaps an existing record (409 CONFLICT)', async () => {
    prismaMock.branch.findFirst.mockResolvedValue({ id: BRANCH_ID, organizationId: ORG_A_ID });
    prismaMock.department.findFirst.mockResolvedValue({
      id: DEPT_A_ID,
      organizationId: ORG_A_ID,
      branchId: BRANCH_ID,
    });
    prismaMock.consumptionRecord.findMany.mockResolvedValue([
      {
        id: 'rec-overlap',
        organizationId: ORG_A_ID,
        branchId: BRANCH_ID,
        departmentId: DEPT_A_ID,
        resourceType: 'ELECTRICITY',
        status: 'DRAFT',
        periodStart: new Date('2026-04-15'),
        periodEnd: new Date('2026-04-20'),
      },
    ]);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .post('/api/v1/consumption-records')
      .set('Authorization', `Bearer ${token}`)
      .send({
        branchId: BRANCH_ID,
        departmentId: DEPT_A_ID,
        resourceType: 'ELECTRICITY',
        quantity: 100,
        unit: 'kWh',
        periodStart: '2026-04-01',
        periodEnd: '2026-04-30',
      });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CONFLICT');
  });

  it('allows adjacent periods (existing record starts after the new period ends)', async () => {
    prismaMock.branch.findFirst.mockResolvedValue({ id: BRANCH_ID, organizationId: ORG_A_ID });
    prismaMock.department.findFirst.mockResolvedValue({
      id: DEPT_A_ID,
      organizationId: ORG_A_ID,
      branchId: BRANCH_ID,
    });
    prismaMock.consumptionRecord.findMany.mockResolvedValue([
      {
        id: 'rec-next',
        organizationId: ORG_A_ID,
        branchId: BRANCH_ID,
        departmentId: DEPT_A_ID,
        resourceType: 'ELECTRICITY',
        status: 'DRAFT',
        periodStart: new Date('2026-05-01'),
        periodEnd: new Date('2026-05-31'),
      },
    ]);
    prismaMock.emissionFactor.findFirst
      .mockResolvedValueOnce(null) // no org override
      .mockResolvedValueOnce(ELEC_FACTOR); // global default
    prismaMock.consumptionRecord.create.mockResolvedValue({
      id: REC_ID,
      organizationId: ORG_A_ID,
      branchId: BRANCH_ID,
      departmentId: DEPT_A_ID,
      resourceType: 'ELECTRICITY',
      quantity: '100',
      unit: 'kWh',
      status: 'DRAFT',
    });
    prismaMock.emissionRecord.create.mockResolvedValue({
      id: 'em-1',
      consumptionRecordId: REC_ID,
      kgCO2e: '45',
      scope: 'SCOPE_2',
    });

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .post('/api/v1/consumption-records')
      .set('Authorization', `Bearer ${token}`)
      .send({
        branchId: BRANCH_ID,
        departmentId: DEPT_A_ID,
        resourceType: 'ELECTRICITY',
        quantity: 100,
        unit: 'kWh',
        periodStart: '2026-04-01',
        periodEnd: '2026-04-30',
      });

    expect(res.status).toBe(201);
  });

  it('ignores REJECTED records when checking for period overlaps', async () => {
    prismaMock.branch.findFirst.mockResolvedValue({ id: BRANCH_ID, organizationId: ORG_A_ID });
    prismaMock.department.findFirst.mockResolvedValue({
      id: DEPT_A_ID,
      organizationId: ORG_A_ID,
      branchId: BRANCH_ID,
    });
    prismaMock.consumptionRecord.findMany.mockResolvedValue([
      {
        id: 'rec-rejected',
        organizationId: ORG_A_ID,
        branchId: BRANCH_ID,
        departmentId: DEPT_A_ID,
        resourceType: 'ELECTRICITY',
        status: 'REJECTED',
        periodStart: new Date('2026-04-10'),
        periodEnd: new Date('2026-04-20'),
      },
    ]);
    prismaMock.emissionFactor.findFirst
      .mockResolvedValueOnce(null) // no org override
      .mockResolvedValueOnce(ELEC_FACTOR); // global default
    prismaMock.consumptionRecord.create.mockResolvedValue({
      id: REC_ID,
      organizationId: ORG_A_ID,
      branchId: BRANCH_ID,
      departmentId: DEPT_A_ID,
      resourceType: 'ELECTRICITY',
      quantity: '100',
      unit: 'kWh',
      status: 'DRAFT',
    });
    prismaMock.emissionRecord.create.mockResolvedValue({
      id: 'em-1',
      consumptionRecordId: REC_ID,
      kgCO2e: '45',
      scope: 'SCOPE_2',
    });

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .post('/api/v1/consumption-records')
      .set('Authorization', `Bearer ${token}`)
      .send({
        branchId: BRANCH_ID,
        departmentId: DEPT_A_ID,
        resourceType: 'ELECTRICITY',
        quantity: 100,
        unit: 'kWh',
        periodStart: '2026-04-01',
        periodEnd: '2026-04-30',
      });

    expect(res.status).toBe(201);
    expect(prismaMock.consumptionRecord.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          status: { not: 'REJECTED' },
        }),
      })
    );
  });

  it('allows editing a record without conflicting with itself', async () => {
    const existingRecord = {
      id: REC_ID,
      organizationId: ORG_A_ID,
      branchId: BRANCH_ID,
      departmentId: DEPT_A_ID,
      resourceType: 'ELECTRICITY',
      quantity: '500',
      unit: 'kWh',
      status: 'DRAFT',
      periodStart: new Date('2026-04-01'),
      periodEnd: new Date('2026-04-30'),
    };
    prismaMock.consumptionRecord.findFirst.mockResolvedValue(existingRecord);
    prismaMock.consumptionRecord.findMany.mockResolvedValue([existingRecord]);
    prismaMock.emissionFactor.findFirst
      .mockResolvedValueOnce(null) // no org override
      .mockResolvedValueOnce(ELEC_FACTOR); // global default
    prismaMock.consumptionRecord.update.mockResolvedValue({
      ...existingRecord,
      quantity: '600',
    });
    prismaMock.emissionRecord.upsert.mockResolvedValue({});

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .patch(`/api/v1/consumption-records/${REC_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ quantity: 600 });

    expect(res.status).toBe(200);
  });

  it('rejects an edit whose new period overlaps a different record (409 CONFLICT)', async () => {
    const existingRecord = {
      id: REC_ID,
      organizationId: ORG_A_ID,
      branchId: BRANCH_ID,
      departmentId: DEPT_A_ID,
      resourceType: 'ELECTRICITY',
      quantity: '500',
      unit: 'kWh',
      status: 'DRAFT',
      periodStart: new Date('2026-04-01'),
      periodEnd: new Date('2026-04-30'),
    };
    const otherRecord = {
      id: 'rec-other',
      organizationId: ORG_A_ID,
      branchId: BRANCH_ID,
      departmentId: DEPT_A_ID,
      resourceType: 'ELECTRICITY',
      status: 'DRAFT',
      periodStart: new Date('2026-04-15'),
      periodEnd: new Date('2026-04-20'),
    };
    prismaMock.consumptionRecord.findFirst.mockResolvedValue(existingRecord);
    prismaMock.consumptionRecord.findMany.mockResolvedValue([existingRecord, otherRecord]);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .patch(`/api/v1/consumption-records/${REC_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ periodStart: '2026-04-15', periodEnd: '2026-04-20' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CONFLICT');
  });

  it('returns 422 FACTOR_NOT_FOUND when an update changes the resource type to one without a factor', async () => {
    const existingRecord = {
      id: REC_ID,
      organizationId: ORG_A_ID,
      branchId: BRANCH_ID,
      departmentId: DEPT_A_ID,
      resourceType: 'ELECTRICITY',
      quantity: '500',
      unit: 'kWh',
      status: 'DRAFT',
      periodStart: new Date('2026-04-01'),
      periodEnd: new Date('2026-04-30'),
    };
    prismaMock.consumptionRecord.findFirst.mockResolvedValue(existingRecord);
    prismaMock.consumptionRecord.findMany.mockResolvedValue([]);
    prismaMock.emissionFactor.findFirst.mockResolvedValue(null);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .patch(`/api/v1/consumption-records/${REC_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ resourceType: 'WATER' });

    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('FACTOR_NOT_FOUND');
    expect(res.body.error.message).toBe(
      'No active emission factor for WATER. Ask a Sustainability Manager to add one.'
    );
  });

  it('returns 422 FACTOR_NOT_FOUND when submitting a record whose resource type has no factor', async () => {
    prismaMock.consumptionRecord.findFirst.mockResolvedValue({
      id: REC_ID,
      organizationId: ORG_A_ID,
      status: 'DRAFT',
      resourceType: 'WATER',
      quantity: '100',
      unit: 'cubic meters',
      periodStart: new Date('2026-04-01'),
      periodEnd: new Date('2026-04-30'),
    });
    prismaMock.emissionFactor.findFirst.mockResolvedValue(null);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .post(`/api/v1/consumption-records/${REC_ID}/submit`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('FACTOR_NOT_FOUND');
    expect(res.body.error.message).toBe(
      'No active emission factor for WATER. Ask a Sustainability Manager to add one.'
    );
  });

  it('returns 422 FACTOR_NOT_FOUND when no emission factor exists for the resource type', async () => {
    prismaMock.consumptionRecord.findMany.mockResolvedValue([]);
    prismaMock.emissionFactor.findFirst.mockResolvedValue(null);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .post('/api/v1/consumption-records')
      .set('Authorization', `Bearer ${token}`)
      .send({
        resourceType: 'WATER',
        quantity: 100,
        unit: 'cubic meters',
        periodStart: '2026-04-01',
        periodEnd: '2026-04-30',
      });

    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('FACTOR_NOT_FOUND');
    expect(res.body.error.message).toBe(
      'No active emission factor for WATER. Ask a Sustainability Manager to add one.'
    );
  });

  it('rejects editing a VERIFIED consumption record with 409', async () => {
    prismaMock.consumptionRecord.findFirst.mockResolvedValue({
      id: REC_ID,
      organizationId: ORG_A_ID,
      status: 'VERIFIED',
      resourceType: 'ELECTRICITY',
      quantity: '500',
      unit: 'kWh',
      periodStart: new Date('2026-04-01'),
      periodEnd: new Date('2026-04-30'),
    });

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .patch(`/api/v1/consumption-records/${REC_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ quantity: 600 });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('INVALID_STATUS_TRANSITION');
  });

  it('submits a DRAFT record and notifies active auditors', async () => {
    prismaMock.consumptionRecord.findFirst.mockResolvedValue({
      id: REC_ID,
      organizationId: ORG_A_ID,
      status: 'DRAFT',
      resourceType: 'ELECTRICITY',
      quantity: '1000',
      unit: 'kWh',
      periodStart: new Date('2026-04-01'),
      periodEnd: new Date('2026-04-30'),
    });
    prismaMock.emissionFactor.findFirst
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(ELEC_FACTOR);
    prismaMock.emissionRecord.upsert.mockResolvedValue({});
    prismaMock.consumptionRecord.update.mockResolvedValue({
      id: REC_ID,
      status: 'SUBMITTED',
      resourceType: 'ELECTRICITY',
      quantity: '1000',
      unit: 'kWh',
    });
    prismaMock.user.findMany.mockResolvedValue([{ id: 'auditor-1' }]);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .post(`/api/v1/consumption-records/${REC_ID}/submit`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('SUBMITTED');
    expect(prismaMock.notification.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: 'auditor-1',
          type: 'CONSUMPTION_SUBMITTED',
        }),
      })
    );
  });
});
