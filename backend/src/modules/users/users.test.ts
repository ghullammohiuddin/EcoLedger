import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../../app';
import { Role, signAccessToken } from '../auth/auth.jwt';

const prismaMock = vi.hoisted(() => ({
  user: {
    findMany: vi.fn(),
    count: vi.fn(),
    findFirst: vi.fn(),
    update: vi.fn(),
  },
  branch: {
    findFirst: vi.fn(),
  },
  auditLog: {
    create: vi.fn().mockResolvedValue({}),
  },
}));

vi.mock('../../lib/prisma', () => ({
  prisma: prismaMock,
}));

const ORG_A_ID = '11111111-1111-4111-8111-111111111111';
const USER_ID = '33333333-3333-4333-8333-333333333333';
const BRANCH_ID = '44444444-4444-4444-8444-444444444444';

function tokenFor(role: Role, organizationId?: string) {
  return signAccessToken({
    id: 'user-1',
    email: 'user@ecoledger.test',
    role,
    organizationId,
  });
}

describe('Users API (/api/v1/users)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/users');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('rejects users without a permitted role with 403', async () => {
    const token = tokenFor(Role.SUPPLIER, ORG_A_ID);
    const res = await request(app)
      .get('/api/v1/users')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('RBAC_INSUFFICIENT');
  });

  it('lists users scoped by organizationId from verified token', async () => {
    const mockUsers = [
      {
        id: USER_ID,
        organizationId: ORG_A_ID,
        name: 'Sara',
        email: 'sara@green.test',
        role: 'ORG_ADMIN',
        isActive: true,
      },
    ];
    prismaMock.user.findMany.mockResolvedValue(mockUsers);
    prismaMock.user.count.mockResolvedValue(1);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .get('/api/v1/users?page=1&limit=10')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      success: true,
      data: mockUsers,
      meta: { page: 1, limit: 10, total: 1 },
    });
    expect(prismaMock.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { organizationId: ORG_A_ID, isActive: true },
        skip: 0,
        take: 10,
      })
    );
  });

  it('includes inactive users when includeInactive=true', async () => {
    const mockUsers = [
      { id: USER_ID, organizationId: ORG_A_ID, name: 'Sara', isActive: false },
    ];
    prismaMock.user.findMany.mockResolvedValue(mockUsers);
    prismaMock.user.count.mockResolvedValue(1);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .get('/api/v1/users?includeInactive=true')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(prismaMock.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ organizationId: ORG_A_ID }),
      })
    );
  });

  it('treats includeInactive=false as inactive-hidden', async () => {
    const mockUsers = [
      { id: USER_ID, organizationId: ORG_A_ID, name: 'Sara', isActive: true },
    ];
    prismaMock.user.findMany.mockResolvedValue(mockUsers);
    prismaMock.user.count.mockResolvedValue(1);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .get('/api/v1/users?includeInactive=false')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(prismaMock.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { organizationId: ORG_A_ID, isActive: true },
      })
    );
  });

  it('gets a single user belonging to the caller organization', async () => {
    const mockUser = {
      id: USER_ID,
      organizationId: ORG_A_ID,
      name: 'Sara',
      email: 'sara@green.test',
      role: 'ORG_ADMIN',
      isActive: true,
    };
    prismaMock.user.findFirst.mockResolvedValue(mockUser);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .get(`/api/v1/users/${USER_ID}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual(mockUser);
    expect(prismaMock.user.findFirst).toHaveBeenCalledWith({
      where: { id: USER_ID, organizationId: ORG_A_ID },
    });
  });

  it('returns 404 when reading a user owned by another organization', async () => {
    prismaMock.user.findFirst.mockResolvedValue(null);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .get(`/api/v1/users/${USER_ID}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
  });

  it('updates a user after confirming tenant ownership', async () => {
    const existing = {
      id: USER_ID,
      organizationId: ORG_A_ID,
      name: 'Old Name',
      role: 'ORG_ADMIN',
      isActive: true,
    };
    const updated = { ...existing, name: 'New Name' };
    prismaMock.user.findFirst.mockResolvedValue(existing);
    prismaMock.user.update.mockResolvedValue(updated);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .patch(`/api/v1/users/${USER_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'New Name' });

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual(updated);
    expect(prismaMock.user.update).toHaveBeenCalledWith({
      where: { id: USER_ID },
      data: { name: 'New Name' },
    });
    expect(prismaMock.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          action: 'UPDATE',
          entity: 'User',
          entityId: USER_ID,
        }),
      })
    );
  });

  it('deactivates a user after confirming tenant ownership', async () => {
    const existing = {
      id: USER_ID,
      organizationId: ORG_A_ID,
      name: 'Sara',
      role: 'ORG_ADMIN',
      isActive: true,
    };
    prismaMock.user.findFirst.mockResolvedValue(existing);
    prismaMock.user.update.mockResolvedValue({ ...existing, isActive: false });

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .delete(`/api/v1/users/${USER_ID}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(204);
    expect(prismaMock.user.update).toHaveBeenCalledWith({
      where: { id: USER_ID },
      data: { isActive: false },
    });
    expect(prismaMock.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          action: 'DEACTIVATE',
          entity: 'User',
          entityId: USER_ID,
        }),
      })
    );
  });

  it('validates the update body with Zod (400)', async () => {
    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .patch(`/api/v1/users/${USER_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'A' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('forbids non-write roles from updating a user with 403', async () => {
    const token = tokenFor(Role.AUDITOR, ORG_A_ID);
    const res = await request(app)
      .patch(`/api/v1/users/${USER_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'New Name' });

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('RBAC_INSUFFICIENT');
    expect(prismaMock.user.findFirst).not.toHaveBeenCalled();
  });

  it('lets Platform Admin list users without organizationId filter', async () => {
    const mockUsers = [
      { id: USER_ID, organizationId: ORG_A_ID, name: 'Sara', isActive: true },
    ];
    prismaMock.user.findMany.mockResolvedValue(mockUsers);
    prismaMock.user.count.mockResolvedValue(1);

    const token = tokenFor(Role.PLATFORM_ADMIN);
    const res = await request(app)
      .get('/api/v1/users')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(prismaMock.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ isActive: true }),
        skip: 0,
        take: 20,
      })
    );
  });

  it('assigns a branch belonging to the caller organization', async () => {
    const existing = {
      id: USER_ID,
      organizationId: ORG_A_ID,
      name: 'Sara',
      role: 'ORG_ADMIN',
      isActive: true,
      branchId: null,
    };
    const updated = { ...existing, branchId: BRANCH_ID };
    prismaMock.user.findFirst.mockResolvedValue(existing);
    prismaMock.branch.findFirst.mockResolvedValue({
      id: BRANCH_ID,
      organizationId: ORG_A_ID,
      name: 'HQ',
    });
    prismaMock.user.update.mockResolvedValue(updated);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .patch(`/api/v1/users/${USER_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ branchId: BRANCH_ID });

    expect(res.status).toBe(200);
    expect(res.body.data.branchId).toBe(BRANCH_ID);
    expect(prismaMock.branch.findFirst).toHaveBeenCalledWith({
      where: { id: BRANCH_ID, organizationId: ORG_A_ID },
    });
    expect(prismaMock.user.update).toHaveBeenCalledWith({
      where: { id: USER_ID },
      data: { branchId: BRANCH_ID },
    });
  });

  it('returns 404 when assigning a branch from another organization', async () => {
    const existing = {
      id: USER_ID,
      organizationId: ORG_A_ID,
      name: 'Sara',
      role: 'ORG_ADMIN',
      isActive: true,
      branchId: null,
    };
    prismaMock.user.findFirst.mockResolvedValue(existing);
    prismaMock.branch.findFirst.mockResolvedValue(null);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .patch(`/api/v1/users/${USER_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ branchId: BRANCH_ID });

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('BRANCH_NOT_FOUND_IN_ORG');
    expect(prismaMock.user.update).not.toHaveBeenCalled();
  });

  it('rejects an invalid branchId with 400', async () => {
    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .patch(`/api/v1/users/${USER_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ branchId: 'not-a-uuid' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
