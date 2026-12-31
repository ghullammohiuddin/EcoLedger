import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../../app';
import { Role, signAccessToken } from '../auth/auth.jwt';

const prismaMock = vi.hoisted(() => ({
  invite: {
    findMany: vi.fn(),
    count: vi.fn(),
    findFirst: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  organization: {
    findUnique: vi.fn(),
  },
  auditLog: {
    create: vi.fn().mockResolvedValue({}),
  },
}));

vi.mock('../../lib/prisma', () => ({
  prisma: prismaMock,
}));

const ORG_A_ID = '11111111-1111-4111-8111-111111111111';
const INVITE_ID = '33333333-3333-4333-8333-333333333333';

function tokenFor(role: Role, organizationId?: string) {
  return signAccessToken({
    id: 'user-1',
    email: 'user@ecoledger.test',
    role,
    organizationId,
  });
}

describe('Invites API (/api/v1/invites)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/invites');
    expect(res.status).toBe(401);
  });

  it('forbids suppliers from viewing invites with 403', async () => {
    const token = tokenFor(Role.SUPPLIER, ORG_A_ID);
    const res = await request(app)
      .get('/api/v1/invites')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  it('lists invites scoped by organizationId from token', async () => {
    const mockInvites = [
      {
        id: INVITE_ID,
        email: 'alice@ecoledger.test',
        organizationId: ORG_A_ID,
        status: 'PENDING',
        createdAt: '2026-12-31T14:07:58.593Z',
        organization: { id: ORG_A_ID, name: 'Org A' },
      },
    ];
    prismaMock.invite.findMany.mockResolvedValue(mockInvites);
    prismaMock.invite.count.mockResolvedValue(1);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .get('/api/v1/invites?page=1&limit=10')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      success: true,
      data: mockInvites,
      meta: { page: 1, limit: 10, total: 1 },
    });
    expect(prismaMock.invite.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { organizationId: ORG_A_ID },
        skip: 0,
        take: 10,
      })
    );
  });

  it('creates an invite using token organizationId', async () => {
    prismaMock.organization.findUnique.mockResolvedValue({
      id: ORG_A_ID,
      name: 'Org A',
    });
    const created = {
      id: INVITE_ID,
      email: 'alice@ecoledger.test',
      organizationId: ORG_A_ID,
      status: 'PENDING',
      createdAt: new Date(),
      organization: { id: ORG_A_ID, name: 'Org A' },
    };
    prismaMock.invite.create.mockResolvedValue(created);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .post('/api/v1/invites')
      .set('Authorization', `Bearer ${token}`)
      .send({ email: 'ALICE@EcoLedger.Test' });

    expect(res.status).toBe(201);
    expect(res.body.data.email).toBe('alice@ecoledger.test');
    expect(prismaMock.invite.create).toHaveBeenCalledWith({
      data: {
        email: 'alice@ecoledger.test',
        organizationId: ORG_A_ID,
        status: 'PENDING',
      },
      include: expect.any(Object),
    });
  });

  it('returns 404 when creating an invite under a nonexistent organization', async () => {
    prismaMock.organization.findUnique.mockResolvedValue(null);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .post('/api/v1/invites')
      .set('Authorization', `Bearer ${token}`)
      .send({ email: 'alice@ecoledger.test' });

    expect(res.status).toBe(404);
    expect(prismaMock.invite.create).not.toHaveBeenCalled();
  });

  it('forbids non-write roles from creating invites', async () => {
    const token = tokenFor(Role.DEPT_MANAGER, ORG_A_ID);
    const res = await request(app)
      .post('/api/v1/invites')
      .set('Authorization', `Bearer ${token}`)
      .send({ email: 'alice@ecoledger.test' });
    expect(res.status).toBe(403);
  });

  it('gets a single invite belonging to the caller organization', async () => {
    const existing = {
      id: INVITE_ID,
      email: 'alice@ecoledger.test',
      organizationId: ORG_A_ID,
      status: 'PENDING',
    };
    prismaMock.invite.findFirst.mockResolvedValue(existing);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .get(`/api/v1/invites/${INVITE_ID}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(INVITE_ID);
    expect(prismaMock.invite.findFirst).toHaveBeenCalledWith({
      where: { id: INVITE_ID, organizationId: ORG_A_ID },
      include: expect.any(Object),
    });
  });

  it('returns 404 for an invite from another organization', async () => {
    prismaMock.invite.findFirst.mockResolvedValue(null);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .get(`/api/v1/invites/${INVITE_ID}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
  });

  it('consumes a pending invite', async () => {
    const existing = {
      id: INVITE_ID,
      email: 'alice@ecoledger.test',
      organizationId: ORG_A_ID,
      status: 'PENDING',
      expiresAt: null,
    };
    const consumed = { ...existing, status: 'CONSUMED' };
    prismaMock.invite.findUnique.mockResolvedValue(existing);
    prismaMock.invite.update.mockResolvedValue(consumed);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .patch(`/api/v1/invites/${INVITE_ID}/consume`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('CONSUMED');
  });

  it('returns 409 when consuming an already consumed invite', async () => {
    prismaMock.invite.findUnique.mockResolvedValue({
      id: INVITE_ID,
      email: 'alice@ecoledger.test',
      organizationId: ORG_A_ID,
      status: 'CONSUMED',
      expiresAt: null,
    });

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .patch(`/api/v1/invites/${INVITE_ID}/consume`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(409);
  });

  it('deletes an invite belonging to the caller organization', async () => {
    const existing = {
      id: INVITE_ID,
      email: 'alice@ecoledger.test',
      organizationId: ORG_A_ID,
      status: 'PENDING',
    };
    prismaMock.invite.findFirst.mockResolvedValue(existing);
    prismaMock.invite.delete.mockResolvedValue(existing);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .delete(`/api/v1/invites/${INVITE_ID}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(204);
    expect(prismaMock.invite.delete).toHaveBeenCalledWith({ where: { id: INVITE_ID } });
  });

  it('platform admin can list invites across all organizations', async () => {
    prismaMock.invite.findMany.mockResolvedValue([]);
    prismaMock.invite.count.mockResolvedValue(0);

    const token = tokenFor(Role.PLATFORM_ADMIN);
    const res = await request(app)
      .get('/api/v1/invites')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(prismaMock.invite.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {},
      })
    );
  });
});
