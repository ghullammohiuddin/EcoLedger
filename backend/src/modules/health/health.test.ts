import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../../app';

describe('GET /api/v1/health', () => {
  it('returns 200 with the standard success envelope', async () => {
    const res = await request(app).get('/api/v1/health');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
    expect(res.body.data.service).toBe('ecoledger-backend');
    expect(typeof res.body.data.timestamp).toBe('string');
  });

  it('returns 404 with standard error envelope for unknown routes', async () => {
    const res = await request(app).get('/api/v1/does-not-exist');

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
