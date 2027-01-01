import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../../app';
import { Role, signAccessToken } from '../auth/auth.jwt';

const prismaMock = vi.hoisted(() => {
  const mock = {
    consumptionRecord: {
      findMany: vi.fn(),
      count: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
    },
    verification: {
      findMany: vi.fn(),
      create: vi.fn(),
    },
    auditLog: {
      create: vi.fn().mockResolvedValue({}),
    },
    notification: {
      create: vi.fn().mockResolvedValue({ id: 'notif-1' }),
    },
    $transaction: vi.fn(),
  };
  mock.$transaction.mockImplementation((callback: (tx: typeof mock) => unknown) => callback(mock));
  return mock;
});

vi.mock('../../lib/prisma', () => ({
  prisma: prismaMock,
}));

const ORG_A_ID = '11111111-1111-4111-8111-111111111111';
const RECORD_ID = '44444444-4444-4444-8444-444444444444';
const AUDITOR_ID = '55555555-5555-4555-8555-555555555555';
const CREATOR_ID = '66666666-6666-4666-8666-666666666666';
const VERIFICATION_ID = '77777777-7777-4777-8777-777777777777';

function tokenFor(role: Role, organizationId?: string, id = AUDITOR_ID) {
  return signAccessToken({
    id,
    email: 'user@ecoledger.test',
    role,
    organizationId,
  });
}

describe('Verification API (/api/v1/verification)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prismaMock.$transaction.mockImplementation((callback: (tx: typeof prismaMock) => unknown) =>
      callback(prismaMock)
    );
  });

  it('rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/verification/queue');
    expect(res.status).toBe(401);
  });

  it('forbids non-auditor roles from approving or rejecting records (403)', async () => {
    const token = tokenFor(Role.ORG_ADMIN, ORG_A_ID);
    const res = await request(app)
      .post(`/api/v1/verification/${RECORD_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ decision: 'APPROVED' });

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('RBAC_INSUFFICIENT');
    expect(prismaMock.verification.create).not.toHaveBeenCalled();
  });

  it('lists SUBMITTED records in the auditor queue scoped by token organizationId', async () => {
    const queueItems = [
      {
        id: RECORD_ID,
        organizationId: ORG_A_ID,
        status: 'SUBMITTED',
        evidence: [],
      },
    ];
    prismaMock.consumptionRecord.findMany.mockResolvedValue(queueItems);
    prismaMock.consumptionRecord.count.mockResolvedValue(1);

    const token = tokenFor(Role.AUDITOR, ORG_A_ID);
    const res = await request(app)
      .get('/api/v1/verification/queue?page=1&limit=10')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      success: true,
      data: queueItems,
      meta: { page: 1, limit: 10, total: 1 },
    });
    expect(prismaMock.consumptionRecord.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { organizationId: ORG_A_ID, status: 'SUBMITTED' },
        skip: 0,
        take: 10,
      })
    );
  });

  it('requires a comment when rejecting a consumption record (400)', async () => {
    const token = tokenFor(Role.AUDITOR, ORG_A_ID);
    const res = await request(app)
      .post(`/api/v1/verification/${RECORD_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ decision: 'REJECTED' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('forbids an auditor from verifying their own record (403)', async () => {
    prismaMock.consumptionRecord.findFirst.mockResolvedValue({
      id: RECORD_ID,
      status: 'SUBMITTED',
      enteredById: AUDITOR_ID,
      resourceType: 'ELECTRICITY',
    });

    const token = tokenFor(Role.AUDITOR, ORG_A_ID, AUDITOR_ID);
    const res = await request(app)
      .post(`/api/v1/verification/${RECORD_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ decision: 'APPROVED' });

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('SELF_VERIFICATION_FORBIDDEN');
    expect(prismaMock.verification.create).not.toHaveBeenCalled();
  });

  it('rejects verifying a record that is not SUBMITTED (409)', async () => {
    prismaMock.consumptionRecord.findFirst.mockResolvedValue({
      id: RECORD_ID,
      status: 'DRAFT',
      enteredById: CREATOR_ID,
      resourceType: 'ELECTRICITY',
    });

    const token = tokenFor(Role.AUDITOR, ORG_A_ID, AUDITOR_ID);
    const res = await request(app)
      .post(`/api/v1/verification/${RECORD_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ decision: 'APPROVED' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('INVALID_STATUS_TRANSITION');
  });

  it('approves a SUBMITTED record, logs audit, and notifies creator', async () => {
    prismaMock.consumptionRecord.findFirst.mockResolvedValue({
      id: RECORD_ID,
      status: 'SUBMITTED',
      enteredById: CREATOR_ID,
      resourceType: 'ELECTRICITY',
    });
    prismaMock.verification.create.mockResolvedValue({
      id: VERIFICATION_ID,
      decision: 'APPROVED',
      comment: 'Bill matches quantity',
      auditor: { id: AUDITOR_ID, name: 'Auditor', email: 'auditor@ecoledger.test' },
    });
    prismaMock.consumptionRecord.update.mockResolvedValue({
      id: RECORD_ID,
      status: 'VERIFIED',
      resourceType: 'ELECTRICITY',
      enteredById: CREATOR_ID,
    });

    const token = tokenFor(Role.AUDITOR, ORG_A_ID, AUDITOR_ID);
    const res = await request(app)
      .post(`/api/v1/verification/${RECORD_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ decision: 'APPROVED', comment: 'Bill matches quantity' });

    expect(res.status).toBe(201);
    expect(res.body.data.record.status).toBe('VERIFIED');
    expect(prismaMock.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          action: 'APPROVE',
          entity: 'ConsumptionRecord',
          entityId: RECORD_ID,
        }),
      })
    );
    expect(prismaMock.notification.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: CREATOR_ID,
          type: 'CONSUMPTION_VERIFIED',
        }),
      })
    );
  });

  it('rejects a SUBMITTED record with comment, logs audit, and notifies creator', async () => {
    prismaMock.consumptionRecord.findFirst.mockResolvedValue({
      id: RECORD_ID,
      status: 'SUBMITTED',
      enteredById: CREATOR_ID,
      resourceType: 'FUEL',
    });
    prismaMock.verification.create.mockResolvedValue({
      id: VERIFICATION_ID,
      decision: 'REJECTED',
      comment: 'Invoice missing date',
      auditor: { id: AUDITOR_ID, name: 'Auditor', email: 'auditor@ecoledger.test' },
    });
    prismaMock.consumptionRecord.update.mockResolvedValue({
      id: RECORD_ID,
      status: 'REJECTED',
      resourceType: 'FUEL',
      enteredById: CREATOR_ID,
    });

    const token = tokenFor(Role.AUDITOR, ORG_A_ID, AUDITOR_ID);
    const res = await request(app)
      .post(`/api/v1/verification/${RECORD_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ decision: 'REJECTED', comment: 'Invoice missing date' });

    expect(res.status).toBe(201);
    expect(res.body.data.record.status).toBe('REJECTED');
    expect(prismaMock.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          action: 'REJECT',
          entity: 'ConsumptionRecord',
          entityId: RECORD_ID,
        }),
      })
    );
    expect(prismaMock.notification.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: CREATOR_ID,
          type: 'CONSUMPTION_REJECTED',
        }),
      })
    );
  });

  it('returns verification history for a record in the same organization', async () => {
    prismaMock.consumptionRecord.findFirst.mockResolvedValue({ id: RECORD_ID });
    prismaMock.verification.findMany.mockResolvedValue([
      {
        id: VERIFICATION_ID,
        decision: 'REJECTED',
        comment: 'Missing invoice',
        auditor: { id: AUDITOR_ID, name: 'Auditor', email: 'auditor@ecoledger.test' },
      },
    ]);

    const token = tokenFor(Role.DEPT_MANAGER, ORG_A_ID);
    const res = await request(app)
      .get(`/api/v1/verification/${RECORD_ID}/history`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].decision).toBe('REJECTED');
  });

  it('returns 404 when reading history for a record owned by another organization', async () => {
    prismaMock.consumptionRecord.findFirst.mockResolvedValue(null);

    const token = tokenFor(Role.AUDITOR, ORG_A_ID);
    const res = await request(app)
      .get(`/api/v1/verification/${RECORD_ID}/history`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
  });

  it('returns 404 when verifying a consumption record that does not exist', async () => {
    prismaMock.consumptionRecord.findFirst.mockResolvedValue(null);

    const token = tokenFor(Role.AUDITOR, ORG_A_ID);
    const res = await request(app)
      .post(`/api/v1/verification/${RECORD_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ decision: 'APPROVED' });

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
    expect(prismaMock.verification.create).not.toHaveBeenCalled();
  });

  it('rejects an invalid record id parameter with 400', async () => {
    const token = tokenFor(Role.AUDITOR, ORG_A_ID);
    const res = await request(app)
      .post('/api/v1/verification/not-a-uuid')
      .set('Authorization', `Bearer ${token}`)
      .send({ decision: 'APPROVED' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns an empty history when a record has no verifications', async () => {
    prismaMock.consumptionRecord.findFirst.mockResolvedValue({ id: RECORD_ID });
    prismaMock.verification.findMany.mockResolvedValue([]);

    const token = tokenFor(Role.AUDITOR, ORG_A_ID);
    const res = await request(app)
      .get(`/api/v1/verification/${RECORD_ID}/history`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
  });

  it('includes the rejection comment in the audit log', async () => {
    prismaMock.consumptionRecord.findFirst.mockResolvedValue({
      id: RECORD_ID,
      status: 'SUBMITTED',
      enteredById: CREATOR_ID,
      resourceType: 'FUEL',
    });
    prismaMock.verification.create.mockResolvedValue({
      id: VERIFICATION_ID,
      decision: 'REJECTED',
      comment: 'Invoice missing date',
      auditor: { id: AUDITOR_ID, name: 'Auditor', email: 'auditor@ecoledger.test' },
    });
    prismaMock.consumptionRecord.update.mockResolvedValue({
      id: RECORD_ID,
      status: 'REJECTED',
      resourceType: 'FUEL',
      enteredById: CREATOR_ID,
    });

    const token = tokenFor(Role.AUDITOR, ORG_A_ID, AUDITOR_ID);
    const res = await request(app)
      .post(`/api/v1/verification/${RECORD_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ decision: 'REJECTED', comment: 'Invoice missing date' });

    expect(res.status).toBe(201);
    expect(prismaMock.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          action: 'REJECT',
          entity: 'ConsumptionRecord',
          entityId: RECORD_ID,
          meta: expect.objectContaining({
            decision: 'REJECTED',
            verificationId: VERIFICATION_ID,
            comment: 'Invoice missing date',
          }),
        }),
      })
    );
  });
});
