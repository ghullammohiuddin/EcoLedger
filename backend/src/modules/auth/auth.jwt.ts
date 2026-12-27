// EcoLedger JWT utilities
// Owner: Role A (Platform and Security)
// sign/verify access & refresh tokens for httpOnly cookies

import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { AppError } from '../../lib/app-error';

export interface JwtPayload {
  id: string;
  email: string;
  role: string;
  organizationId?: string;
}

export enum Role {
  PLATFORM_ADMIN = 'PLATFORM_ADMIN',
  ORG_ADMIN = 'ORG_ADMIN',
  SUSTAINABILITY_MANAGER = 'SUSTAINABILITY_MANAGER',
  DEPT_MANAGER = 'DEPT_MANAGER',
  SUPPLIER = 'SUPPLIER',
  AUDITOR = 'AUDITOR',
}

export function signAccessToken(payload: { id: string; email: string; role: string; organizationId?: string }) {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET!, {
    expiresIn: '15m',
  });
}

export function signRefreshToken(payload: { id: string; email: string; role: string; organizationId?: string }) {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET!, {
    expiresIn: '7d',
  });
}

export function verifyAccessToken(token: string): { id: string; email: string; role: string; organizationId?: string } {
  return jwt.verify(token, env.JWT_ACCESS_SECRET!) as { id: string; email: string; role: string; organizationId?: string };
}

export function verifyRefreshToken(token: string): { id: string; email: string; role: string; organizationId?: string } {
  return jwt.verify(token, env.JWT_REFRESH_SECRET!) as { id: string; email: string; role: string; organizationId?: string };
}

// ---------- Single-purpose tokens (email verification, password reset) ----------
// These are short-lived JWTs with a `purpose` claim, so an access token can never be
// used to verify an email or reset a password (and vice versa).

export type PurposeTokenType = 'email-verify' | 'password-reset';

export interface PurposeTokenPayload {
  id: string;
  email: string;
  purpose: PurposeTokenType;
}

export function signPurposeToken(
  payload: { id: string; email: string },
  purpose: PurposeTokenType,
  expiresIn: string
): string {
  return jwt.sign({ ...payload, purpose }, env.JWT_ACCESS_SECRET!, {
    expiresIn,
  } as jwt.SignOptions);
}

export function verifyPurposeToken(token: string, purpose: PurposeTokenType): PurposeTokenPayload {
  let decoded: jwt.JwtPayload;
  try {
    decoded = jwt.verify(token, env.JWT_ACCESS_SECRET!) as jwt.JwtPayload;
  } catch {
    throw new AppError('AUTH_INVALID_TOKEN', 'Invalid or expired token', 400);
  }

  if (decoded.purpose !== purpose || typeof decoded.id !== 'string' || typeof decoded.email !== 'string') {
    throw new AppError('AUTH_INVALID_TOKEN', 'Invalid or expired token', 400);
  }

  return { id: decoded.id, email: decoded.email, purpose };
}