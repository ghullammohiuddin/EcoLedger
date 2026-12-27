import request from 'supertest';
import { Prisma } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../../app';
import { Role, signAccessToken } from '../auth/auth.jwt';

const prismaMock = vi.hoisted(() => ({
  branch: {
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
const ORG_B_ID = '22222222-2222-4222-8222-222222222222';
const BRANCH_ID = '33333333-3333-4333-8333-333333333333';

function tokenFor(role: Role, organizationId?: string) {
  return signAccessToken({
    id: 'user-1',
    email: 'user@ecoledger.test',
    role,
    organizationId,
  });
}

describe('Branches API (/api/v1/branches)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/branches');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('rejects users without a permitted role with 403', async () => {
    const token = tokenFor(Role.SUPPLIER, ORG_A_ID);
    const res = await request(app)
      .get('/api/v1/branches')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('RBAC_INSUFFICIENT');
  });

  it('forbids non-admin roles from creating a branch with 403', async () => {
    const token = tokenFor(Role.AUDITOR, ORG_A_ID);
    const res = await request(app)
      .post('/api/v1/branches')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Lahore HQ', location: 'Lahore' });

    expect(res.status).toBe(403);
    expect(prismaMock.branch.create).not.toHaveBeenCalled();
  });

  it('scopes list queries by organizationId from verified token and returns meta', async () => {
    const mockBranches = [
      { id: BRANCH_ID, organizationId: ORG_A_ID, name: 'HQ', location: 'Lahore' },
    ];
    prismaMock.branch.findMany.mockResolvedValue(mockBranches);
    prismaMock.branch.count.mockResolvedValue(1);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .get('/api/v1/branches?page=1&limit=10')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      success: true,
      data: mockBranches,
      meta: { page: 1, limit: 10, total: 1 },
    });
    expect(prismaMock.branch.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { organizationId: ORG_A_ID, isActive: true },
        skip: 0,
        take: 10,
      })
    );
  });

  it('treats includeInactive=false as inactive-hidden by default', async () => {
    const mockBranches = [
      { id: BRANCH_ID, organizationId: ORG_A_ID, name: 'HQ', location: 'Lahore' },
    ];
    prismaMock.branch.findMany.mockResolvedValue(mockBranches);
    prismaMock.branch.count.mockResolvedValue(1);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .get('/api/v1/branches?includeInactive=false')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(prismaMock.branch.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { organizationId: ORG_A_ID, isActive: true },
        skip: 0,
        take: 20,
      })
    );
  });

  it('validates request body with Zod on create (400)', async () => {
    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .post('/api/v1/branches')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'A' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('creates a branch using token organizationId (ignores client organizationId)', async () => {
    const created = {
      id: BRANCH_ID,
      organizationId: ORG_A_ID,
      name: 'Karachi Plant',
      location: 'Karachi',
    };
    prismaMock.branch.create.mockResolvedValue(created);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .post('/api/v1/branches')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Karachi Plant', location: 'Karachi', organizationId: ORG_B_ID });

    expect(res.status).toBe(201);
    expect(res.body.data).toEqual(created);
    expect(prismaMock.branch.create).toHaveBeenCalledWith({
      data: {
        organizationId: ORG_A_ID,
        name: 'Karachi Plant',
        location: 'Karachi',
      },
    });
    expect(prismaMock.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          action: 'CREATE',
          entity: 'Branch',
          entityId: BRANCH_ID,
        }),
      })
    );
  });

  it('returns 404 when reading a branch owned by another organization', async () => {
    prismaMock.branch.findFirst.mockResolvedValue(null);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .get(`/api/v1/branches/${BRANCH_ID}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
    expect(prismaMock.branch.findFirst).toHaveBeenCalledWith({
      where: { id: BRANCH_ID, organizationId: ORG_A_ID },
    });
  });

  it('updates a branch after confirming tenant ownership', async () => {
    const existing = {
      id: BRANCH_ID,
      organizationId: ORG_A_ID,
      name: 'Old Name',
      location: 'Lahore',
    };
    const updated = { ...existing, name: 'New Name' };
    prismaMock.branch.findFirst.mockResolvedValue(existing);
    prismaMock.branch.update.mockResolvedValue(updated);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .patch(`/api/v1/branches/${BRANCH_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'New Name' });

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual(updated);
    expect(prismaMock.branch.findFirst).toHaveBeenCalledWith({
      where: { id: BRANCH_ID, organizationId: ORG_A_ID },
    });
    expect(prismaMock.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          action: 'UPDATE',
          entity: 'Branch',
          entityId: BRANCH_ID,
        }),
      })
    );
  });

  it('deactivates a branch (soft delete) after confirming tenant ownership', async () => {
    const existing = {
      id: BRANCH_ID,
      organizationId: ORG_A_ID,
      name: 'Temp',
      location: null,
      isActive: true,
    };
    const deactivated = { ...existing, isActive: false };
    prismaMock.branch.findFirst.mockResolvedValue(existing);
    prismaMock.branch.update.mockResolvedValue(deactivated);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .delete(`/api/v1/branches/${BRANCH_ID}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(204);
    expect(prismaMock.branch.update).toHaveBeenCalledWith({
      where: { id: BRANCH_ID },
      data: { isActive: false },
    });
    expect(prismaMock.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          action: 'DEACTIVATE',
          entity: 'Branch',
          entityId: BRANCH_ID,
        }),
      })
    );
  });

  it('hides inactive branches by default in list', async () => {
    const activeBranches = [{ id: BRANCH_ID, organizationId: ORG_A_ID, name: 'Active', isActive: true }];
    prismaMock.branch.findMany.mockResolvedValue(activeBranches);
    prismaMock.branch.count.mockResolvedValue(1);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .get('/api/v1/branches')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(prismaMock.branch.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          organizationId: ORG_A_ID,
          isActive: true,
        }),
      })
    );
  });

  it('includes inactive branches when includeInactive is true', async () => {
    const allBranches = [{ id: BRANCH_ID, organizationId: ORG_A_ID, name: 'Temp', isActive: false }];
    prismaMock.branch.findMany.mockResolvedValue(allBranches);
    prismaMock.branch.count.mockResolvedValue(1);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .get('/api/v1/branches?includeInactive=true')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(prismaMock.branch.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          organizationId: ORG_A_ID,
        }),
      })
    );
    expect(prismaMock.branch.findMany).not.toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ isActive: true }),
      })
    );
  });

  it('returns 409 when creating a duplicate branch name in the same organization', async () => {
    const prismaError = new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
      code: 'P2002',
      clientVersion: '6.19.3',
    });
    prismaMock.branch.create.mockRejectedValue(prismaError);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .post('/api/v1/branches')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Duplicate Name', location: 'Lahore' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('BRANCH_DUPLICATE_NAME');
  });
});
