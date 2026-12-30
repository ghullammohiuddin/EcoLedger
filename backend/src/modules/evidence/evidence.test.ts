import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../../app';
import { Role, signAccessToken } from '../auth/auth.jwt';

const prismaMock = vi.hoisted(() => ({
  consumptionRecord: {
    findFirst: vi.fn(),
  },
  evidence: {
    findMany: vi.fn(),
    count: vi.fn(),
    create: vi.fn(),
    findFirst: vi.fn(),
    delete: vi.fn(),
  },
  auditLog: {
    create: vi.fn().mockResolvedValue({}),
  },
}));

vi.mock('../../lib/prisma', () => ({
  prisma: prismaMock,
}));

vi.mock('cloudinary', () => ({
  config: vi.fn(),
  uploader: {
    upload: vi.fn().mockResolvedValue({
      secure_url: 'https://res.cloudinary.com/demo/image/upload/v1/evidence/test.png',
    }),
  },
  api: {
    v2: {
      url_to_delete: vi.fn().mockResolvedValue({ result: 'ok' }),
    },
  },
}));

const ORG_A_ID = '11111111-1111-4111-8111-111111111111';
const RECORD_ID = '44444444-4444-4444-8444-444444444444';
const EVIDENCE_ID = '77777777-7777-4777-8777-777777777777';
const UPLOADER_ID = '66666666-6666-4666-8666-666666666666';

function tokenFor(role: Role, organizationId?: string, id = 'user-1') {
  return signAccessToken({
    id,
    email: 'user@ecoledger.test',
    role,
    organizationId,
  });
}

describe('Evidence API (/api/v1/consumption-records/:id/evidence)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prismaMock.auditLog.create.mockResolvedValue({});
  });

  it('rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get(`/api/v1/consumption-records/${RECORD_ID}/evidence`);
    expect(res.status).toBe(401);
  });

  it('forbids SUPPLIER role from uploading evidence (403)', async () => {
    const token = tokenFor(Role.SUPPLIER, ORG_A_ID);
    const res = await request(app)
      .post(`/api/v1/consumption-records/${RECORD_ID}/evidence`)
      .set('Authorization', `Bearer ${token}`)
      .attach('file', Buffer.from('fake'), {
        filename: 'test.png',
        contentType: 'image/png',
      });
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('RBAC_INSUFFICIENT');
  });

  it('rejects a file with a disallowed mime type (400)', async () => {
    const token = tokenFor(Role.DEPT_MANAGER, ORG_A_ID);
    const res = await request(app)
      .post(`/api/v1/consumption-records/${RECORD_ID}/evidence`)
      .set('Authorization', `Bearer ${token}`)
      .attach('file', Buffer.from('hello'), {
        filename: 'notes.txt',
        contentType: 'text/plain',
      });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('FILE_TYPE_NOT_ALLOWED');
  });

  it('uploads a valid file to a consumption record and stores it', async () => {
    prismaMock.consumptionRecord.findFirst.mockResolvedValue({ id: RECORD_ID });
    const created = {
      id: EVIDENCE_ID,
      organizationId: ORG_A_ID,
      consumptionRecordId: RECORD_ID,
      fileUrl: 'https://res.cloudinary.com/demo/image/upload/v1/evidence/test.png',
      fileName: 'test.png',
      mimeType: 'image/png',
      sizeBytes: 4,
      uploadedById: UPLOADER_ID,
    };
    prismaMock.evidence.create.mockResolvedValue(created);

    const token = tokenFor(Role.DEPT_MANAGER, ORG_A_ID, UPLOADER_ID);
    const res = await request(app)
      .post(`/api/v1/consumption-records/${RECORD_ID}/evidence`)
      .set('Authorization', `Bearer ${token}`)
      .attach('file', Buffer.from('fake'), {
        filename: 'test.png',
        contentType: 'image/png',
      });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ success: true, data: created });
    expect(prismaMock.evidence.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        organizationId: ORG_A_ID,
        consumptionRecordId: RECORD_ID,
        fileName: 'test.png',
        mimeType: 'image/png',
        sizeBytes: 4,
        uploadedById: UPLOADER_ID,
      }),
    });
    expect(prismaMock.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          action: 'CREATE',
          entity: 'Evidence',
          entityId: EVIDENCE_ID,
        }),
      })
    );
  });

  it('lists evidence for a record with pagination meta', async () => {
    prismaMock.consumptionRecord.findFirst.mockResolvedValue({ id: RECORD_ID });
    const items = [
      {
        id: EVIDENCE_ID,
        fileName: 'test.png',
        fileUrl: 'https://res.cloudinary.com/demo/image/upload/v1/evidence/test.png',
        uploadedBy: { id: UPLOADER_ID, name: 'Hameed', email: 'hameed@ecoledger.test' },
      },
    ];
    prismaMock.evidence.findMany.mockResolvedValue(items);
    prismaMock.evidence.count.mockResolvedValue(1);

    const token = tokenFor(Role.AUDITOR, ORG_A_ID);
    const res = await request(app)
      .get(`/api/v1/consumption-records/${RECORD_ID}/evidence?page=1&limit=20`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      success: true,
      data: items,
      meta: { page: 1, limit: 20, total: 1 },
    });
    expect(prismaMock.evidence.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { consumptionRecordId: RECORD_ID, organizationId: ORG_A_ID },
        skip: 0,
        take: 20,
      })
    );
  });

  it('returns 404 when listing evidence for a record of another organization', async () => {
    prismaMock.consumptionRecord.findFirst.mockResolvedValue(null);

    const token = tokenFor(Role.AUDITOR, ORG_A_ID);
    const res = await request(app)
      .get(`/api/v1/consumption-records/${RECORD_ID}/evidence`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
  });

  it('allows the uploader to delete evidence', async () => {
    const evidence = {
      id: EVIDENCE_ID,
      organizationId: ORG_A_ID,
      consumptionRecordId: RECORD_ID,
      fileUrl: 'https://res.cloudinary.com/demo/image/upload/v1/evidence/test.png',
      fileName: 'test.png',
      mimeType: 'image/png',
      sizeBytes: 4,
      uploadedById: UPLOADER_ID,
    };
    prismaMock.evidence.findFirst.mockResolvedValue(evidence);
    prismaMock.evidence.delete.mockResolvedValue(evidence);

    const token = tokenFor(Role.DEPT_MANAGER, ORG_A_ID, UPLOADER_ID);
    const res = await request(app)
      .delete(`/api/v1/consumption-records/${RECORD_ID}/evidence/${EVIDENCE_ID}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(204);
    expect(prismaMock.evidence.delete).toHaveBeenCalledWith({
      where: { id: EVIDENCE_ID },
    });
  });

  it('forbids deleting evidence when the user is not the uploader and not an auditor (403)', async () => {
    const evidence = {
      id: EVIDENCE_ID,
      organizationId: ORG_A_ID,
      consumptionRecordId: RECORD_ID,
      fileUrl: 'https://res.cloudinary.com/demo/image/upload/v1/evidence/test.png',
      fileName: 'test.png',
      mimeType: 'image/png',
      sizeBytes: 4,
      uploadedById: UPLOADER_ID,
    };
    prismaMock.evidence.findFirst.mockResolvedValue(evidence);

    const token = tokenFor(Role.DEPT_MANAGER, ORG_A_ID, 'someone-else');
    const res = await request(app)
      .delete(`/api/v1/consumption-records/${RECORD_ID}/evidence/${EVIDENCE_ID}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
    expect(prismaMock.evidence.delete).not.toHaveBeenCalled();
  });
});
