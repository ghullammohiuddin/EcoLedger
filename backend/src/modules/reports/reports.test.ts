import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../../app';

const prismaMock = vi.hoisted(() => ({
  report: {
    findMany: vi.fn(),
    count: vi.fn(),
    findFirst: vi.fn(),
  },
}));

vi.mock('../../lib/prisma', () => ({
  prisma: prismaMock,
}));

const REPORT_ID = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';

describe('Public Reports API (/api/v1/public/reports)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lists only public reports (isPublic = true) with pagination meta', async () => {
    const mockReports = [
      {
        id: REPORT_ID,
        title: 'FY 2025 Sustainability & GHG Ledger',
        periodStart: '2025-01-01T00:00:00.000Z',
        periodEnd: '2025-12-31T00:00:00.000Z',
        snapshot: { totalKgCO2e: 14820000, verifiedOnly: true },
        fileUrl: null,
        isPublic: true,
        createdAt: new Date().toISOString(),
        organization: { name: 'Green Corp', industry: 'Manufacturing' },
      },
    ];
    prismaMock.report.findMany.mockResolvedValue(mockReports);
    prismaMock.report.count.mockResolvedValue(1);

    const res = await request(app).get('/api/v1/public/reports?page=1&limit=10');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.meta).toEqual({ page: 1, limit: 10, total: 1 });
    expect(prismaMock.report.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { isPublic: true },
      })
    );
  });

  it('supports search query while keeping isPublic = true filter', async () => {
    prismaMock.report.findMany.mockResolvedValue([]);
    prismaMock.report.count.mockResolvedValue(0);

    const res = await request(app).get('/api/v1/public/reports?search=ledger');

    expect(res.status).toBe(200);
    expect(prismaMock.report.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ isPublic: true }),
      })
    );
  });

  it('returns 200 with a single public report', async () => {
    prismaMock.report.findFirst.mockResolvedValue({
      id: REPORT_ID,
      title: 'FY 2025 Sustainability Report',
      periodStart: '2025-01-01T00:00:00.000Z',
      periodEnd: '2025-12-31T00:00:00.000Z',
      snapshot: { totalKgCO2e: 14820000 },
      fileUrl: null,
      isPublic: true,
      createdAt: new Date().toISOString(),
      organization: { name: 'Green Corp', industry: 'Manufacturing' },
    });

    const res = await request(app).get(`/api/v1/public/reports/${REPORT_ID}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe(REPORT_ID);
    expect(prismaMock.report.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: REPORT_ID, isPublic: true },
      })
    );
  });

  it('returns 404 when report is missing or private (isPublic = false)', async () => {
    prismaMock.report.findFirst.mockResolvedValue(null);

    const res = await request(app).get(`/api/v1/public/reports/${REPORT_ID}`);

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('rejects non-UUID id with 400 VALIDATION_ERROR', async () => {
    const res = await request(app).get('/api/v1/public/reports/not-a-uuid');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
