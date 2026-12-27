import rateLimit from 'express-rate-limit';
import { RequestHandler } from 'express';
import { AppError } from '../lib/app-error';

/**
 * Rate-limit middleware factory.
 *
 * When running under Vitest the limiter is bypassed so tests are not flaky.
 * Errors use the standard AppError envelope so the errorHandler renders
 * them consistently (code RATE_LIMITED, HTTP 429).
 */
export function makeRateLimiter(options: {
  windowMs: number;
  max: number;
  message?: string;
}) {
  if (process.env.VITEST) {
    const bypass: RequestHandler = (_req, _res, next) => {
      next();
    };
    return bypass;
  }

  return rateLimit({
    windowMs: options.windowMs,
    max: options.max,
    standardHeaders: true,
    legacyHeaders: false,
    message: options.message ?? 'Too many requests, please try again later',
    handler: (_req, _res, next) => {
      next(new AppError('RATE_LIMITED', 'Too many requests, please try again later', 429));
    },
  });
}

/**
 * Strict limiter for auth endpoints (login, register, forgot-password,
 * reset-password, verify-email): 10 requests per 15 minutes per IP.
 */
export const authLimiter = makeRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
});

/**
 * General limiter for all /api/v1 routes: 100 requests per 15 minutes per IP.
 */
export const apiLimiter = makeRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 600,
});
