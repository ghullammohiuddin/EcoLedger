import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../../app';
import { Role, signAccessToken } from '../auth/auth.jwt';

const prismaMock = vi.hoisted(() => ({
  supplier: {
    findMany: vi.fn(),
    count: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  invite: {
    findFirst: vi.fn(),
    create: vi.fn(),
  },
  user: {
    findFirst: vi.fn(),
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
const SUPPLIER_ID = '33333333-3333-4333-8333-333333333333';
const INVITE_ID = '55555555-5555-4555-8555-555555555555';
const MISSING_USER_ID = '99999999-9999-4999-8999-999999999999';

function tokenFor(role: Role, organizationId?: string) {
  return signAccessToken({
    id: 'user-1',
    email: 'user@ecoledger.test',
    role,
    organizationId,
  });
}

describe('Suppliers API (/api/v1/suppliers)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/suppliers');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('rejects users without a permitted role with 403', async () => {
    const token = tokenFor(Role.SUPPLIER, ORG_A_ID);
    const res = await request(app)
      .get('/api/v1/suppliers')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('RBAC_INSUFFICIENT');
  });

  it('scopes list queries by organizationId from token and returns meta', async () => {
    const mockSuppliers = [
      {
        id: SUPPLIER_ID,
        organizationId: ORG_A_ID,
        name: 'Acme',
        contactEmail: 'acme@ecoledger.test',
        contactUserId: null,
      },
    ];
    prismaMock.supplier.findMany.mockResolvedValue(mockSuppliers);
    prismaMock.supplier.count.mockResolvedValue(1);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .get('/api/v1/suppliers?page=1&limit=10')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      success: true,
      data: mockSuppliers,
      meta: { page: 1, limit: 10, total: 1 },
    });
    expect(prismaMock.supplier.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { organizationId: ORG_A_ID },
        skip: 0,
        take: 10,
      })
    );
  });

  it('filters the list by search on name or contact email', async () => {
    prismaMock.supplier.findMany.mockResolvedValue([]);
    prismaMock.supplier.count.mockResolvedValue(0);

    const token = tokenFor(Role.AUDITOR, ORG_A_ID);
    const res = await request(app)
      .get('/api/v1/suppliers?search=acme')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(prismaMock.supplier.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          organizationId: ORG_A_ID,
          OR: [
            { name: { contains: 'acme', mode: 'insensitive' } },
            { contactEmail: { contains: 'acme', mode: 'insensitive' } },
          ],
        },
      })
    );
  });

  it('validates request body with Zod on create (400)', async () => {
    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .post('/api/v1/suppliers')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Acme' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(prismaMock.supplier.create).not.toHaveBeenCalled();
  });

  it('creates a supplier (normalized email) and sends an invite', async () => {
    const created = {
      id: SUPPLIER_ID,
      organizationId: ORG_A_ID,
      name: 'Acme',
      contactEmail: 'acme@ecoledger.test',
      contactUserId: null,
    };
    const invite = {
      id: INVITE_ID,
      email: 'acme@ecoledger.test',
      organizationId: ORG_A_ID,
      status: 'PENDING',
    };
    prismaMock.supplier.create.mockResolvedValue(created);
    prismaMock.invite.findFirst.mockResolvedValue(null);
    prismaMock.organization.findUnique.mockResolvedValue({ id: ORG_A_ID });
    prismaMock.invite.create.mockResolvedValue(invite);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .post('/api/v1/suppliers')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Acme', contactEmail: 'ACME@EcoLedger.Test' });

    expect(res.status).toBe(201);
    expect(res.body.data).toEqual(created);
    expect(prismaMock.supplier.create).toHaveBeenCalledWith({
      data: {
        organizationId: ORG_A_ID,
        name: 'Acme',
        contactEmail: 'acme@ecoledger.test',
      },
    });
    expect(prismaMock.invite.create).toHaveBeenCalledWith({
      data: {
        email: 'acme@ecoledger.test',
        organizationId: ORG_A_ID,
        status: 'PENDING',
      },
      include: expect.any(Object),
    });
  });

  it('does not send a duplicate invite when one already exists for the email', async () => {
    const created = {
      id: SUPPLIER_ID,
      organizationId: ORG_A_ID,
      name: 'Acme',
      contactEmail: 'acme@ecoledger.test',
      contactUserId: null,
    };
    prismaMock.supplier.create.mockResolvedValue(created);
    prismaMock.invite.findFirst.mockResolvedValue({
      id: INVITE_ID,
      email: 'acme@ecoledger.test',
    });

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .post('/api/v1/suppliers')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Acme', contactEmail: 'acme@ecoledger.test' });

    expect(res.status).toBe(201);
    expect(prismaMock.invite.create).not.toHaveBeenCalled();
  });

  it('returns 404 when contactUserId does not match a user in the organization', async () => {
    prismaMock.user.findFirst.mockResolvedValue(null);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .post('/api/v1/suppliers')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Acme',
        contactEmail: 'acme@ecoledger.test',
        contactUserId: MISSING_USER_ID,
      });

    expect(res.status).toBe(404);
    expect(prismaMock.supplier.create).not.toHaveBeenCalled();
  });

  it('returns 404 when updating with a contactUserId that does not match a user', async () => {
    const existing = {
      id: SUPPLIER_ID,
      organizationId: ORG_A_ID,
      name: 'Acme',
      contactEmail: 'acme@ecoledger.test',
      contactUserId: null,
    };
    prismaMock.supplier.findFirst.mockResolvedValue(existing);
    prismaMock.user.findFirst.mockResolvedValue(null);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .patch(`/api/v1/suppliers/${SUPPLIER_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ contactUserId: MISSING_USER_ID });

    expect(res.status).toBe(404);
    expect(prismaMock.supplier.update).not.toHaveBeenCalled();
  });

  it('returns 404 when reading a supplier owned by another organization', async () => {
    prismaMock.supplier.findFirst.mockResolvedValue(null);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .get(`/api/v1/suppliers/${SUPPLIER_ID}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
    expect(prismaMock.supplier.findFirst).toHaveBeenCalledWith({
      where: { id: SUPPLIER_ID, organizationId: ORG_A_ID },
    });
  });

  it('updates a supplier after confirming tenant ownership', async () => {
    const existing = {
      id: SUPPLIER_ID,
      organizationId: ORG_A_ID,
      name: 'Acme',
      contactEmail: 'acme@ecoledger.test',
      contactUserId: null,
    };
    const updated = { ...existing, name: 'Acme Ltd' };
    prismaMock.supplier.findFirst.mockResolvedValue(existing);
    prismaMock.supplier.update.mockResolvedValue(updated);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .patch(`/api/v1/suppliers/${SUPPLIER_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Acme Ltd' });

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual(updated);
    expect(prismaMock.supplier.findFirst).toHaveBeenCalledWith({
      where: { id: SUPPLIER_ID, organizationId: ORG_A_ID },
    });
    expect(prismaMock.supplier.update).toHaveBeenCalledWith({
      where: { id: SUPPLIER_ID },
      data: { name: 'Acme Ltd' },
    });
    expect(prismaMock.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          action: 'UPDATE',
          entity: 'Supplier',
          entityId: SUPPLIER_ID,
        }),
      })
    );
  });

  it('rejects an update with no fields (400)', async () => {
    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .patch(`/api/v1/suppliers/${SUPPLIER_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('deletes a supplier (204) after confirming tenant ownership', async () => {
    const existing = {
      id: SUPPLIER_ID,
      organizationId: ORG_A_ID,
      name: 'Acme',
      contactEmail: 'acme@ecoledger.test',
      contactUserId: null,
    };
    const deleted = existing;
    prismaMock.supplier.findFirst.mockResolvedValue(existing);
    prismaMock.supplier.delete.mockResolvedValue(deleted);

    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .delete(`/api/v1/suppliers/${SUPPLIER_ID}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(204);
    expect(prismaMock.supplier.delete).toHaveBeenCalledWith({ where: { id: SUPPLIER_ID } });
    expect(prismaMock.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          action: 'DELETE',
          entity: 'Supplier',
          entityId: SUPPLIER_ID,
        }),
      })
    );
  });
});
