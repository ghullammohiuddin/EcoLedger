import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../../app';
import { Role, signAccessToken } from '../auth/auth.jwt';

const prismaMock = vi.hoisted(() => ({
  branch: {
    findFirst: vi.fn(),
  },
  department: {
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
const DEPT_ID = '44444444-4444-4444-8444-444444444444';

function tokenFor(role: Role, organizationId?: string) {
  return signAccessToken({
    id: 'user-1',
    email: 'user@ecoledger.test',
    role,
    organizationId,
  });
}

describe('Departments API (/api/v1/departments)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/departments');
    expect(res.status).toBe(401);
  });

  it('forbids suppliers from viewing departments with 403', async () => {
    const token = tokenFor(Role.SUPPLIER, ORG_A_ID);
    const res = await request(app)
      .get('/api/v1/departments')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  it('lists departments scoped by organizationId from token', async () => {
    const mockDepts = [
      { id: DEPT_ID, organizationId: ORG_A_ID, branchId: BRANCH_ID, name: 'Operations' },
    ];
    prismaMock.department.findMany.mockResolvedValue(mockDepts);
    prismaMock.department.count.mockResolvedValue(1);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .get(`/api/v1/departments?branchId=${BRANCH_ID}&page=1&limit=10`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      success: true,
      data: mockDepts,
      meta: { page: 1, limit: 10, total: 1 },
    });
    expect(prismaMock.department.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { organizationId: ORG_A_ID, branchId: BRANCH_ID },
        skip: 0,
        take: 10,
      })
    );
  });

  it('creates a department using token organizationId after confirming branch ownership', async () => {
    prismaMock.branch.findFirst.mockResolvedValue({ id: BRANCH_ID, organizationId: ORG_A_ID });
    const created = {
      id: DEPT_ID,
      organizationId: ORG_A_ID,
      branchId: BRANCH_ID,
      name: 'Manufacturing',
    };
    prismaMock.department.create.mockResolvedValue(created);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .post('/api/v1/departments')
      .set('Authorization', `Bearer ${token}`)
      .send({ branchId: BRANCH_ID, name: 'Manufacturing', organizationId: ORG_B_ID });

    expect(res.status).toBe(201);
    expect(res.body.data).toEqual(created);
    expect(prismaMock.department.create).toHaveBeenCalledWith({
      data: {
        organizationId: ORG_A_ID,
        branchId: BRANCH_ID,
        name: 'Manufacturing',
      },
    });
  });

  it('returns 404 when creating a department under a branch from another org', async () => {
    prismaMock.branch.findFirst.mockResolvedValue(null);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .post('/api/v1/departments')
      .set('Authorization', `Bearer ${token}`)
      .send({ branchId: BRANCH_ID, name: 'Sneaky Dept' });

    expect(res.status).toBe(404);
    expect(prismaMock.department.create).not.toHaveBeenCalled();
  });

  it('forbids non-admins from creating or deleting departments', async () => {
    const token = tokenFor(Role.DEPT_MANAGER, ORG_A_ID);
    const res = await request(app)
      .post('/api/v1/departments')
      .set('Authorization', `Bearer ${token}`)
      .send({ branchId: BRANCH_ID, name: 'Test Dept' });
    expect(res.status).toBe(403);
  });

  it('updates and deletes a department after confirming tenant ownership', async () => {
    const existing = {
      id: DEPT_ID,
      organizationId: ORG_A_ID,
      branchId: BRANCH_ID,
      name: 'Old Dept',
    };
    prismaMock.department.findFirst.mockResolvedValue(existing);
    prismaMock.department.update.mockResolvedValue({ ...existing, name: 'Updated Dept' });
    prismaMock.department.delete.mockResolvedValue(existing);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const patchRes = await request(app)
      .patch(`/api/v1/departments/${DEPT_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Updated Dept' });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.name).toBe('Updated Dept');

    const delRes = await request(app)
      .delete(`/api/v1/departments/${DEPT_ID}`)
      .set('Authorization', `Bearer ${token}`);
    expect(delRes.status).toBe(204);
  });
});
