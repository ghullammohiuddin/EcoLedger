import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import express from 'express';
import request from 'supertest';
import { makeRateLimiter } from './rate-limit';
import { errorHandler } from './error-handler';

describe('rate limiter', () => {
  beforeEach(() => {
    delete process.env.VITEST;
  });

  afterEach(() => {
    process.env.VITEST = '1';
  });

  it('returns 429 with RATE_LIMITED code after exceeding the limit', async () => {
    const app = express();
    const limiter = makeRateLimiter({ windowMs: 60_000, max: 2 });
    app.use(limiter);
    app.get('/', (_req, res) => res.send('ok'));
    app.use(errorHandler);

    await request(app).get('/');
    await request(app).get('/');
    const res = await request(app).get('/');

    expect(res.status).toBe(429);
    expect(res.body.error.code).toBe('RATE_LIMITED');
  });
});
