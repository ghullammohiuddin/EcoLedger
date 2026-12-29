import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../../app';
import { Role, signAccessToken } from '../auth/auth.jwt';

const prismaMock = vi.hoisted(() => ({
  emissionFactor: {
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

const ORG_A_ID = '11111111-1111-4111-8111-111111111111';
const FACTOR_ID = '55555555-5555-4555-8555-555555555555';

function tokenFor(role: Role, organizationId?: string) {
  return signAccessToken({
    id: 'user-1',
    email: 'user@ecoledger.test',
    role,
    organizationId,
  });
}

describe('Emission Factors API (/api/v1/emission-factors)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/emission-factors');
    expect(res.status).toBe(401);
  });

  it('lists org overrides plus global defaults for tenant roles', async () => {
    prismaMock.emissionFactor.findMany.mockResolvedValue([
      {
        id: FACTOR_ID,
        organizationId: null,
        resourceType: 'ELECTRICITY',
        unit: 'kWh',
        kgCO2ePerUnit: '0.45',
        scope: 'SCOPE_2',
        sourceLabel: 'Sample (demo data)',
      },
    ]);
    prismaMock.emissionFactor.count.mockResolvedValue(1);

    const token = tokenFor(Role.DEPT_MANAGER, ORG_A_ID);
    const res = await request(app)
      .get('/api/v1/emission-factors?resourceType=ELECTRICITY')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(prismaMock.emissionFactor.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          OR: [{ organizationId: ORG_A_ID }, { organizationId: null }],
          resourceType: 'ELECTRICITY',
        },
      })
    );
  });

  it('allows sustainability manager to create an org override factor', async () => {
    const created = {
      id: FACTOR_ID,
      organizationId: ORG_A_ID,
      resourceType: 'ELECTRICITY',
      unit: 'kWh',
      kgCO2ePerUnit: '0.42',
      scope: 'SCOPE_2',
      sourceLabel: 'Sample (demo data) - org override',
    };
    prismaMock.emissionFactor.create.mockResolvedValue(created);

    const token = tokenFor(Role.SUSTAINABILITY_MANAGER, ORG_A_ID);
    const res = await request(app)
      .post('/api/v1/emission-factors')
      .set('Authorization', `Bearer ${token}`)
      .send({
        resourceType: 'ELECTRICITY',
        unit: 'kWh',
        kgCO2ePerUnit: 0.42,
        scope: 'SCOPE_2',
        sourceLabel: 'Sample (demo data) - org override',
      });

    expect(res.status).toBe(201);
    expect(res.body.data).toEqual(created);
    expect(prismaMock.emissionFactor.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ organizationId: ORG_A_ID }),
      })
    );
  });

  it('allows platform admin to create a global default factor', async () => {
    prismaMock.emissionFactor.create.mockResolvedValue({
      id: FACTOR_ID,
      organizationId: null,
      resourceType: 'FUEL',
      unit: 'liters',
      kgCO2ePerUnit: '2.68',
      scope: 'SCOPE_1',
      sourceLabel: 'Sample (demo data)',
    });

    const token = tokenFor(Role.PLATFORM_ADMIN);
    const res = await request(app)
      .post('/api/v1/emission-factors')
      .set('Authorization', `Bearer ${token}`)
      .send({
        resourceType: 'FUEL',
        unit: 'liters',
        kgCO2ePerUnit: 2.68,
        scope: 'SCOPE_1',
        sourceLabel: 'Sample (demo data)',
      });

    expect(res.status).toBe(201);
    expect(prismaMock.emissionFactor.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ organizationId: null }),
      })
    );
  });

  it('forbids auditors and dept managers from creating factors', async () => {
    const token = tokenFor(Role.AUDITOR, ORG_A_ID);
    const res = await request(app)
      .post('/api/v1/emission-factors')
      .set('Authorization', `Bearer ${token}`)
      .send({
        resourceType: 'FUEL',
        unit: 'liters',
        kgCO2ePerUnit: 2.68,
        scope: 'SCOPE_1',
        sourceLabel: 'Unauthorized',
      });
    expect(res.status).toBe(403);
  });

  it('returns 404 when a tenant tries to update a global default factor', async () => {
    prismaMock.emissionFactor.findFirst.mockResolvedValue(null);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .patch(`/api/v1/emission-factors/${FACTOR_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ kgCO2ePerUnit: 0.99 });

    expect(res.status).toBe(404);
    expect(prismaMock.emissionFactor.findFirst).toHaveBeenCalledWith({
      where: { id: FACTOR_ID, organizationId: ORG_A_ID },
    });
  });

  it('rejects negative or zero factor values with 400', async () => {
    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .post('/api/v1/emission-factors')
      .set('Authorization', `Bearer ${token}`)
      .send({
        resourceType: 'ELECTRICITY',
        unit: 'kWh',
        kgCO2ePerUnit: -1,
        scope: 'SCOPE_2',
        sourceLabel: 'Invalid factor',
      });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
