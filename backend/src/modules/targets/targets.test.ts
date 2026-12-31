import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../../app';
import { Role, signAccessToken } from '../auth/auth.jwt';

const prismaMock = vi.hoisted(() => ({
  target: {
    findMany: vi.fn(),
    count: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  auditLog: {
    create: vi.fn().mockResolvedValue({}),
  },
}));

vi.mock('../../lib/prisma', () => ({
  prisma: prismaMock,
}));

vi.mock('../emissions/emissions.service', () => ({
  getEmissionsSummary: vi.fn().mockResolvedValue({
    groupBy: 'scope',
    verifiedOnly: true,
    totalKgCO2e: 950,
    recordCount: 2,
    buckets: [],
  }),
}));

const ORG_A_ID = '11111111-1111-4111-8111-111111111111';
const TARGET_ID = '88888888-8888-4888-8888-888888888888';

function tokenFor(role: Role, organizationId?: string, id = 'user-1') {
  return signAccessToken({
    id,
    email: 'user@ecoledger.test',
    role,
    organizationId,
  });
}

const TARGET = {
  id: TARGET_ID,
  organizationId: ORG_A_ID,
  metric: 'reduce total emissions by 10%',
  baselineYear: 2024,
  baselineValue: '1000',
  reductionPercent: '10',
  deadline: new Date('2027-12-31'),
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('Targets API (/api/v1/targets)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prismaMock.auditLog.create.mockResolvedValue({});
  });

  it('rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/targets');
    expect(res.status).toBe(401);
  });

  it('forbids SUPPLIER role from listing targets (403)', async () => {
    const token = tokenFor(Role.SUPPLIER, ORG_A_ID);
    const res = await request(app)
      .get('/api/v1/targets')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('RBAC_INSUFFICIENT');
  });

  it('lists targets scoped by token organizationId with meta', async () => {
    const items = [TARGET];
    prismaMock.target.findMany.mockResolvedValue(items);
    prismaMock.target.count.mockResolvedValue(1);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .get('/api/v1/targets?page=1&limit=20')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].id).toBe(TARGET_ID);
    expect(res.body.meta).toEqual({ page: 1, limit: 20, total: 1 });
    expect(prismaMock.target.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { organizationId: ORG_A_ID },
        skip: 0,
        take: 20,
      })
    );
  });

  it('creates a target as Sustainability Manager (201)', async () => {
    const created = {
      ...TARGET,
      metric: 'reduce total emissions by 10%',
    };
    prismaMock.target.create.mockResolvedValue(created);

    const token = tokenFor(Role.SUSTAINABILITY_MANAGER, ORG_A_ID);
    const res = await request(app)
      .post('/api/v1/targets')
      .set('Authorization', `Bearer ${token}`)
      .send({
        metric: 'reduce total emissions by 10%',
        baselineYear: 2024,
        baselineValue: 1000,
        reductionPercent: 10,
        deadline: '2027-12-31T00:00:00.000Z',
      });

    expect(res.status).toBe(201);
    expect(res.body.data.id).toBe(TARGET_ID);
    expect(res.body.data.metric).toBe('reduce total emissions by 10%');
    expect(prismaMock.target.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        organizationId: ORG_A_ID,
        metric: 'reduce total emissions by 10%',
        baselineYear: 2024,
        baselineValue: '1000',
        reductionPercent: '10',
      }),
    });
  });

  it('rejects creating a target with reductionPercent > 100 (400)', async () => {
    const token = tokenFor(Role.SUSTAINABILITY_MANAGER, ORG_A_ID);
    const res = await request(app)
      .post('/api/v1/targets')
      .set('Authorization', `Bearer ${token}`)
      .send({
        metric: 'reduce total emissions',
        baselineYear: 2024,
        baselineValue: 1000,
        reductionPercent: 150,
        deadline: '2027-12-31T00:00:00.000Z',
      });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('computes target progress: current 950 vs baseline 1000 and 10% reduction -> AT_RISK, progress 0.5', async () => {
    prismaMock.target.findFirst.mockResolvedValue(TARGET);

    const token = tokenFor(Role.AUDITOR, ORG_A_ID);
    const res = await request(app)
      .get(`/api/v1/targets/${TARGET_ID}/progress`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('AT_RISK');
    expect(res.body.data.progress).toBe(0.5);
    expect(res.body.data.currentTotalKgCO2e).toBe(950);
    expect(res.body.data.targetValueKgCO2e).toBe(900);
  });

  it('computes target progress as ON_TRACK when current <= target value', async () => {
    prismaMock.target.findFirst.mockResolvedValue(TARGET);
    const { getEmissionsSummary } = await import('../emissions/emissions.service');
    vi.mocked(getEmissionsSummary).mockResolvedValue({
      groupBy: 'scope',
      verifiedOnly: true,
      totalKgCO2e: 850,
      recordCount: 1,
      buckets: [],
    });

    const token = tokenFor(Role.AUDITOR, ORG_A_ID);
    const res = await request(app)
      .get(`/api/v1/targets/${TARGET_ID}/progress`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('ON_TRACK');
    expect(res.body.data.progress).toBe(1);
  });

  it('computes target progress as OFF_TRACK when current >= baseline', async () => {
    prismaMock.target.findFirst.mockResolvedValue(TARGET);
    const { getEmissionsSummary } = await import('../emissions/emissions.service');
    vi.mocked(getEmissionsSummary).mockResolvedValue({
      groupBy: 'scope',
      verifiedOnly: true,
      totalKgCO2e: 1200,
      recordCount: 1,
      buckets: [],
    });

    const token = tokenFor(Role.AUDITOR, ORG_A_ID);
    const res = await request(app)
      .get(`/api/v1/targets/${TARGET_ID}/progress`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('OFF_TRACK');
    expect(res.body.data.progress).toBe(0);
  });

  it('forbids DEPT_MANAGER from deleting a target (403)', async () => {
    const token = tokenFor(Role.DEPT_MANAGER, ORG_A_ID);
    const res = await request(app)
      .delete(`/api/v1/targets/${TARGET_ID}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('RBAC_INSUFFICIENT');
    expect(prismaMock.target.delete).not.toHaveBeenCalled();
  });

  it('returns 404 when the target does not exist', async () => {
    prismaMock.target.findFirst.mockResolvedValue(null);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .get(`/api/v1/targets/${TARGET_ID}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
  });
});
