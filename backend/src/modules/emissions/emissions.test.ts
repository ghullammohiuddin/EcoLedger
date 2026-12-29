import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../../app';
import { Role, signAccessToken } from '../auth/auth.jwt';

const prismaMock = vi.hoisted(() => ({
  emissionFactor: {
    findFirst: vi.fn(),
  },
  emissionRecord: {
    findMany: vi.fn(),
  },
}));

vi.mock('../../lib/prisma', () => ({
  prisma: prismaMock,
}));

const ORG_A_ID = '11111111-1111-4111-8111-111111111111';

function tokenFor(role: Role, organizationId?: string) {
  return signAccessToken({
    id: 'user-1',
    email: 'user@ecoledger.test',
    role,
    organizationId,
  });
}

describe('Emissions API (/api/v1/emissions)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('previews emissions calculation without persisting to DB', async () => {
    prismaMock.emissionFactor.findFirst
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({
        id: 'factor-elec',
        organizationId: null,
        resourceType: 'ELECTRICITY',
        unit: 'kWh',
        kgCO2ePerUnit: '0.45',
        scope: 'SCOPE_2',
        sourceLabel: 'Sample (demo data)',
        validFrom: new Date('2026-01-01T00:00:00.000Z'),
      });

    const token = tokenFor(Role.DEPT_MANAGER, ORG_A_ID);
    const res = await request(app)
      .post('/api/v1/emissions/calculate')
      .set('Authorization', `Bearer ${token}`)
      .send({
        resourceType: 'ELECTRICITY',
        quantity: 2,
        unit: 'MWh',
      });

    expect(res.status).toBe(200);
    expect(res.body.data.kgCO2e).toBe(900);
    expect(res.body.data.convertedQuantity).toBe(2000);
    expect(res.body.data.scope).toBe('SCOPE_2');
  });

  it('filters summary by VERIFIED status by default', async () => {
    prismaMock.emissionRecord.findMany.mockResolvedValue([
      {
        scope: 'SCOPE_2',
        kgCO2e: '450',
        consumptionRecord: {
          periodStart: new Date('2026-04-01T00:00:00.000Z'),
          branchId: 'b1',
          departmentId: 'd1',
          branch: { name: 'Headquarters' },
          department: { name: 'Operations' },
        },
      },
      {
        scope: 'SCOPE_1',
        kgCO2e: '536',
        consumptionRecord: {
          periodStart: new Date('2026-04-01T00:00:00.000Z'),
          branchId: 'b2',
          departmentId: 'd2',
          branch: { name: 'North Plant' },
          department: { name: 'Manufacturing' },
        },
      },
    ]);

    const token = tokenFor(Role.SUSTAINABILITY_MANAGER, ORG_A_ID);
    const res = await request(app)
      .get('/api/v1/emissions/summary?groupBy=scope')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.verifiedOnly).toBe(true);
    expect(res.body.data.totalKgCO2e).toBe(986);
    expect(res.body.data.buckets).toEqual([
      { key: 'SCOPE_1', label: 'SCOPE 1', kgCO2e: 536, recordCount: 1 },
      { key: 'SCOPE_2', label: 'SCOPE 2', kgCO2e: 450, recordCount: 1 },
    ]);
    expect(prismaMock.emissionRecord.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          organizationId: ORG_A_ID,
          consumptionRecord: expect.objectContaining({
            organizationId: ORG_A_ID,
            status: 'VERIFIED',
          }),
        }),
      })
    );
  });

  it('groups emissions summary by month when requested', async () => {
    prismaMock.emissionRecord.findMany.mockResolvedValue([
      {
        scope: 'SCOPE_2',
        kgCO2e: '100',
        consumptionRecord: {
          periodStart: new Date('2026-04-01T00:00:00.000Z'),
          branchId: 'b1',
          departmentId: 'd1',
          branch: { name: 'Headquarters' },
          department: { name: 'Operations' },
        },
      },
      {
        scope: 'SCOPE_2',
        kgCO2e: '250',
        consumptionRecord: {
          periodStart: new Date('2026-05-01T00:00:00.000Z'),
          branchId: 'b1',
          departmentId: 'd1',
          branch: { name: 'Headquarters' },
          department: { name: 'Operations' },
        },
      },
    ]);

    const token = tokenFor(Role.AUDITOR, ORG_A_ID);
    const res = await request(app)
      .get('/api/v1/emissions/summary?groupBy=month&verifiedOnly=false')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.verifiedOnly).toBe(false);
    expect(res.body.data.buckets).toEqual([
      { key: '2026-04', label: '2026-04', kgCO2e: 100, recordCount: 1 },
      { key: '2026-05', label: '2026-05', kgCO2e: 250, recordCount: 1 },
    ]);
  });
});
