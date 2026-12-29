import request from 'supertest';
import { Prisma } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../../app';
import { Role, signAccessToken } from '../auth/auth.jwt';

const prismaMock = vi.hoisted(() => ({
  organization: {
    findMany: vi.fn(),
    count: vi.fn(),
    findFirst: vi.fn(),
    update: vi.fn(),
  },
  auditLog: {
    create: vi.fn().mockResolvedValue({}),
  },
}));

vi.mock('../../lib/prisma', () => ({
  prisma: prismaMock,
}));

const ORG_A_ID = '11111111-1111-4111-8111-111111111111';
const ORG_B_ID = '22222222-2222-4222-8222-222222222222';

function tokenFor(role: Role, organizationId?: string) {
  return signAccessToken({
    id: 'user-1',
    email: 'user@ecoledger.test',
    role,
    organizationId,
  });
}

describe('Organizations API (/api/v1/organizations)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/organizations');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('rejects users without a permitted role with 403', async () => {
    const token = tokenFor(Role.SUPPLIER, ORG_A_ID);
    const res = await request(app)
      .get('/api/v1/organizations')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('RBAC_INSUFFICIENT');
  });

  it('scopes list by organizationId for non-platform-admin (own org only)', async () => {
    const mockOrgs = [{ id: ORG_A_ID, name: 'Green Co', industry: 'Energy', status: 'ACTIVE' }];
    prismaMock.organization.findMany.mockResolvedValue(mockOrgs);
    prismaMock.organization.count.mockResolvedValue(1);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .get('/api/v1/organizations?page=1&limit=10')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      success: true,
      data: mockOrgs,
      meta: { page: 1, limit: 10, total: 1 },
    });
    expect(prismaMock.organization.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: ORG_A_ID, status: 'ACTIVE' },
        skip: 0,
        take: 10,
      })
    );
  });

  it('lets Platform Admin list all organizations without org filter', async () => {
    const mockOrgs = [
      { id: ORG_A_ID, name: 'Green Co', status: 'ACTIVE' },
      { id: ORG_B_ID, name: 'Blue Co', status: 'ACTIVE' },
    ];
    prismaMock.organization.findMany.mockResolvedValue(mockOrgs);
    prismaMock.organization.count.mockResolvedValue(2);

    const token = tokenFor(Role.PLATFORM_ADMIN);
    const res = await request(app)
      .get('/api/v1/organizations')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(prismaMock.organization.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { status: 'ACTIVE' },
      })
    );
  });

  it('hides suspended organizations by default', async () => {
    const activeOrgs = [{ id: ORG_A_ID, name: 'Green Co', status: 'ACTIVE' }];
    prismaMock.organization.findMany.mockResolvedValue(activeOrgs);
    prismaMock.organization.count.mockResolvedValue(1);

    const token = tokenFor(Role.PLATFORM_ADMIN);
    const res = await request(app)
      .get('/api/v1/organizations')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(prismaMock.organization.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ status: 'ACTIVE' }),
      })
    );
  });

  it('includes suspended organizations when includeInactive=true', async () => {
    const allOrgs = [{ id: ORG_A_ID, name: 'Green Co', status: 'SUSPENDED' }];
    prismaMock.organization.findMany.mockResolvedValue(allOrgs);
    prismaMock.organization.count.mockResolvedValue(1);

    const token = tokenFor(Role.PLATFORM_ADMIN);
    const res = await request(app)
      .get('/api/v1/organizations?includeInactive=true')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(prismaMock.organization.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.not.objectContaining({ status: 'ACTIVE' }),
      })
    );
  });

  it('gets a single organization', async () => {
    const mockOrg = { id: ORG_A_ID, name: 'Green Co', status: 'ACTIVE' };
    prismaMock.organization.findFirst.mockResolvedValue(mockOrg);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .get(`/api/v1/organizations/${ORG_A_ID}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual(mockOrg);
  });

  it('returns 404 when org admin reads another organization', async () => {
    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .get(`/api/v1/organizations/${ORG_B_ID}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
    expect(prismaMock.organization.findFirst).not.toHaveBeenCalled();
  });

  it('updates an organization', async () => {
    const existing = { id: ORG_A_ID, name: 'Old Name', industry: 'Energy', status: 'ACTIVE' };
    const updated = { ...existing, name: 'New Name' };
    prismaMock.organization.findFirst.mockResolvedValue(existing);
    prismaMock.organization.update.mockResolvedValue(updated);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .patch(`/api/v1/organizations/${ORG_A_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'New Name' });

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual(updated);
    expect(prismaMock.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          action: 'UPDATE',
          entity: 'Organization',
          entityId: ORG_A_ID,
        }),
      })
    );
  });

  it('validates update body (400)', async () => {
    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .patch(`/api/v1/organizations/${ORG_A_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'A' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('deactivates (suspends) an organization - Platform Admin only', async () => {
    const existing = { id: ORG_A_ID, name: 'Green Co', status: 'ACTIVE' };
    prismaMock.organization.findFirst.mockResolvedValue(existing);
    prismaMock.organization.update.mockResolvedValue({ ...existing, status: 'SUSPENDED' });

    const token = tokenFor(Role.PLATFORM_ADMIN);
    const res = await request(app)
      .delete(`/api/v1/organizations/${ORG_A_ID}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(204);
    expect(prismaMock.organization.update).toHaveBeenCalledWith({
      where: { id: ORG_A_ID },
      data: { status: 'SUSPENDED' },
    });
    expect(prismaMock.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          action: 'SUSPEND',
          entity: 'Organization',
          entityId: ORG_A_ID,
        }),
      })
    );
  });

  it('forbids Org Admin from suspending with 403', async () => {
    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .delete(`/api/v1/organizations/${ORG_A_ID}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('RBAC_INSUFFICIENT');
  });

  it('returns 409 on duplicate organization name', async () => {
    const prismaError = new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
      code: 'P2002',
      clientVersion: '6.19.3',
    });
    const existing = { id: ORG_A_ID, name: 'Green Co', status: 'ACTIVE' };
    prismaMock.organization.findFirst.mockResolvedValue(existing);
    prismaMock.organization.update.mockRejectedValue(prismaError);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .patch(`/api/v1/organizations/${ORG_A_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Duplicate Name' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('ORGANIZATION_NAME_TAKEN');
  });
});
