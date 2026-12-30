import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../../app';
import { Role, signAccessToken } from '../auth/auth.jwt';

const prismaMock = vi.hoisted(() => ({
  inquiry: {
    create: vi.fn(),
    findMany: vi.fn(),
    count: vi.fn(),
    findUnique: vi.fn(),
  },
  auditLog: {
    create: vi.fn().mockResolvedValue({}),
  },
}));

vi.mock('../../lib/prisma', () => ({
  prisma: prismaMock,
}));

const INQUIRY_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

function tokenFor(role: Role, organizationId?: string) {
  return signAccessToken({
    id: 'user-1',
    email: 'admin@ecoledger.test',
    role,
    organizationId,
  });
}

describe('Inquiries API (/api/v1/inquiries)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('allows public BUSINESS_INQUIRY submission with phone and structured details', async () => {
    const details = { industry: 'Manufacturing', branches: 5, interest: 'ESG Reporting' };
    const mockInquiry = {
      id: INQUIRY_ID,
      type: 'BUSINESS_INQUIRY',
      name: 'Amna Arshad',
      email: 'amna@example.com',
      company: 'Green Corp',
      phone: '+92 300 1234567',
      message: 'We would like a demo of EcoLedger for our 5 branches.',
      details,
      createdAt: new Date().toISOString(),
    };
    prismaMock.inquiry.create.mockResolvedValue(mockInquiry);

    const res = await request(app).post('/api/v1/inquiries').send({
      type: 'BUSINESS_INQUIRY',
      name: 'Amna Arshad',
      email: 'AMNA@EXAMPLE.COM',
      company: 'Green Corp',
      phone: '+92 300 1234567',
      message: 'We would like a demo of EcoLedger for our 5 branches.',
      details,
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.type).toBe('BUSINESS_INQUIRY');
    expect(prismaMock.inquiry.create).toHaveBeenCalledWith({
      data: {
        type: 'BUSINESS_INQUIRY',
        name: 'Amna Arshad',
        email: 'amna@example.com',
        company: 'Green Corp',
        phone: '+92 300 1234567',
        message: 'We would like a demo of EcoLedger for our 5 branches.',
        details,
      },
    });
    expect(prismaMock.auditLog.create).toHaveBeenCalledOnce();
  });

  it('defaults type to CONTACT when omitted', async () => {
    prismaMock.inquiry.create.mockResolvedValue({
      id: INQUIRY_ID,
      type: 'CONTACT',
      name: 'Sara Khan',
      email: 'sara@example.com',
      message: 'Hello, I have a question about EcoLedger.',
      createdAt: new Date().toISOString(),
    });

    const res = await request(app).post('/api/v1/inquiries').send({
      name: 'Sara Khan',
      email: 'sara@example.com',
      message: 'Hello, I have a question about EcoLedger.',
    });

    expect(res.status).toBe(201);
    expect(prismaMock.inquiry.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ type: 'CONTACT' }),
    });
  });

  it('rejects invalid public submission with 400 VALIDATION_ERROR', async () => {
    const res = await request(app).post('/api/v1/inquiries').send({
      type: 'INVALID_TYPE',
      name: 'A',
      email: 'not-an-email',
      message: 'short',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(prismaMock.inquiry.create).not.toHaveBeenCalled();
  });

  it('rejects unauthenticated GET /api/v1/inquiries with 401', async () => {
    const res = await request(app).get('/api/v1/inquiries');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('forbids non-Platform Admin roles from listing inquiries with 403', async () => {
    const token = tokenFor(Role.ORG_ADMIN, '11111111-1111-4111-8111-111111111111');
    const res = await request(app)
      .get('/api/v1/inquiries')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('RBAC_INSUFFICIENT');
    expect(prismaMock.inquiry.findMany).not.toHaveBeenCalled();
  });

  it('allows Platform Admin to filter inquiries by type with pagination meta', async () => {
    const mockItems = [
      {
        id: INQUIRY_ID,
        type: 'SUSTAINABILITY_ASSESSMENT',
        name: 'Amna Arshad',
        email: 'amna@example.com',
        company: 'Green Corp',
        message: 'Assessment submission for our operations.',
        details: { electricityUsage: 'High' },
        createdAt: new Date().toISOString(),
      },
    ];
    prismaMock.inquiry.findMany.mockResolvedValue(mockItems);
    prismaMock.inquiry.count.mockResolvedValue(1);

    const token = tokenFor(Role.PLATFORM_ADMIN);
    const res = await request(app)
      .get('/api/v1/inquiries?type=SUSTAINABILITY_ASSESSMENT&page=1&limit=10')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.meta).toEqual({ page: 1, limit: 10, total: 1 });
    expect(prismaMock.inquiry.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { type: 'SUSTAINABILITY_ASSESSMENT' },
      })
    );
  });

  it('returns 404 when Platform Admin requests a missing inquiry', async () => {
    prismaMock.inquiry.findUnique.mockResolvedValue(null);

    const token = tokenFor(Role.PLATFORM_ADMIN);
    const res = await request(app)
      .get(`/api/v1/inquiries/${INQUIRY_ID}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
