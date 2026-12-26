// EcoLedger JWT utilities
// Owner: Role A (Platform and Security)
// sign/verify access & refresh tokens for httpOnly cookies

import jwt from 'jsonwebtoken';
import { env } from '../../config/env';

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