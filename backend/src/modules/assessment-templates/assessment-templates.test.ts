import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../../app';
import { Role, signAccessToken } from '../auth/auth.jwt';

const prismaMock = vi.hoisted(() => ({
  assessmentTemplate: {
    findMany: vi.fn(),
  },
  auditLog: {
    create: vi.fn().mockResolvedValue({}),
  },
}));

vi.mock('../../lib/prisma', () => ({
  prisma: prismaMock,
}));

const ORG_A_ID = '11111111-1111-4111-8111-111111111111';
const TEMPLATE_ID = '99999999-9999-4999-8999-999999999999';

function tokenFor(role: Role, organizationId?: string) {
  return signAccessToken({
    id: 'user-1',
    email: 'user@ecoledger.test',
    role,
    organizationId,
  });
}

describe('Assessment Templates API (/api/v1/assessment-templates/active)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/assessment-templates/active');
    expect(res.status).toBe(401);
  });

  it('lists only active templates', async () => {
    const templates = [
      {
        id: TEMPLATE_ID,
        name: 'Supplier Sustainability Self-Assessment',
        questions: [],
        isActive: true,
      },
    ];
    prismaMock.assessmentTemplate.findMany.mockResolvedValue(templates);

    const token = tokenFor(Role.AUDITOR, ORG_A_ID);
    const res = await request(app)
      .get('/api/v1/assessment-templates/active')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual(templates);
    expect(prismaMock.assessmentTemplate.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { isActive: true },
      })
    );
  });
});
