import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../../app';
import { signAccessToken, Role } from '../auth/auth.jwt';

const prismaMock = vi.hoisted(() => ({
  auditLog: {
    findMany: vi.fn(),
  },
}));

vi.mock('../../lib/prisma', () => ({
  prisma: prismaMock,
}));

const ORG_ID = '11111111-1111-4111-8111-111111111111';
const LOG = {
  id: '44444444-4444-4444-8444-444444444444',
  userId: 'u1',
  action: 'BRANCH_CREATED',
  entity: 'branch',
  entityId: 'b1',
  meta: null,
  createdAt: new Date('2026-12-27T10:00:00Z'),
};

function tokenFor(role: Role, organizationId?: string) {
  return signAccessToken({
    id: 'user-1',
    email: 'user@ecoledger.test',
    role,
    organizationId,
  });
}

describe('GET /api/v1/audit-logs', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/audit-logs');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('scopes logs by organizationId for non-admin roles', async () => {
    prismaMock.auditLog.findMany.mockResolvedValue([LOG]);

    const token = tokenFor(Role.ORG_ADMIN, ORG_ID);
    const res = await request(app)
      .get('/api/v1/audit-logs')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0]).toMatchObject({
      id: LOG.id,
      userId: LOG.userId,
      action: LOG.action,
      entity: LOG.entity,
      entityId: LOG.entityId,
    });
    expect(prismaMock.auditLog.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { organizationId: ORG_ID },
        orderBy: { createdAt: 'desc' },
      })
    );
  });

  it('lets Platform Admin see all logs (no organizationId filter)', async () => {
    prismaMock.auditLog.findMany.mockResolvedValue([]);

    const token = tokenFor(Role.PLATFORM_ADMIN);
    const res = await request(app)
      .get('/api/v1/audit-logs')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(prismaMock.auditLog.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: {} })
    );
  });

  it('rejects an invalid from date with 400', async () => {
    const token = tokenFor(Role.ORG_ADMIN, ORG_ID);
    const res = await request(app)
      .get('/api/v1/audit-logs?from=not-a-date')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('filters by action when provided', async () => {
    prismaMock.auditLog.findMany.mockResolvedValue([]);

    const token = tokenFor(Role.ORG_ADMIN, ORG_ID);
    const res = await request(app)
      .get('/api/v1/audit-logs?action=LOGIN')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(prismaMock.auditLog.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { organizationId: ORG_ID, action: 'LOGIN' } })
    );
  });
});
