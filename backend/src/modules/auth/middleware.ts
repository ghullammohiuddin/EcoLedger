// EcoLedger auth middleware
// Owner: Role A (Platform and Security)
// requireAuth, requireRole, requireTenant — used on every protected route

import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, verifyRefreshToken, JwtPayload, Role } from './jwt';
import { AppError } from '../../lib/app-error';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: Role;
        organizationId?: string;
      };
    }
  }
}

// ---------- requireAuth ----------
// Verifies the httpOnly access token cookie and attaches req.user.
// If no valid token, responds with 401.
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded = verifyAccessToken(token);
      req.user = {
        id: decoded.id,
        email: decoded.email,
        role: decoded.role as Role,
        organizationId: decoded.organizationId,
      };
      return next();
    } catch (err) {
      // fall through to cookie check below
    }
  }

  // If no Bearer token, try httpOnly accessToken cookie
  const accessToken = req.cookies?.accessToken;
  if (!accessToken) {
    return next(new AppError('AUTH_INVALID_TOKEN', 'No valid access token provided', 401));
  }

  try {
    const decoded = verifyAccessToken(accessToken);
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role as Role,
      organizationId: decoded.organizationId,
    };
    return next();
  } catch (err) {
    return next(new AppError('AUTH_INVALID_TOKEN', 'Invalid or expired access token', 401));
  }
}

// ---------- requireRole ----------
// Returns 403 if req.user.role is not one of the allowed roles.
export function requireRole(...allowedRoles: Role[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(new AppError('RBAC_INSUFFICIENT', 'Insufficient permissions', 403));
    }
    return next();
  };
}

// ---------- requireTenant ----------
// Ensures non-PLATFORM_ADMIN users always scope by organizationId from the verified token.
// Platform Admin is the only cross-tenant role. If orgId is missing for a non-admin, 403.
export function requireTenant(req: Request, res: Response, next: NextFunction): void {
  if (!req.user) {
    return next(new AppError('AUTH_REQUIRED', 'Authentication required', 401));
  }

  if (req.user.role !== Role.PLATFORM_ADMIN && !req.user.organizationId) {
    return next(new AppError('RBAC_TENANT_ISOLATION', 'Tenant isolation: organizationId required from token', 403));
  }

  return next();
}