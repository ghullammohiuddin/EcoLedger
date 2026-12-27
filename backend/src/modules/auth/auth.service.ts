import { signAccessToken, signRefreshToken, JwtPayload, verifyRefreshToken } from './auth.jwt';
import { prisma } from '../../lib/prisma';
import { AppError } from '../../lib/app-error';
import bcrypt from 'bcryptjs';

export interface LoginResult {
  user: {
    id: string;
    email: string;
    role: string;
    organizationId?: string | null;
  };
  accessToken: string;
  refreshToken: string;
}

export async function login(email: string, password: string): Promise<LoginResult> {
  // Find user by email (includes passwordHash)
  const user = await prisma.user.findUnique({
    where: { email },
    include: { organization: true },
  });

  if (!user || !user.passwordHash) {
    throw new AppError('AUTH_INVALID_CREDENTIALS', 'Invalid email or password', 401);
  }

  // Verify password
  const passwordMatch = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatch) {
    throw new AppError('AUTH_INVALID_CREDENTIALS', 'Invalid email or password', 401);
  }

  // Build payload
  const payload: JwtPayload = {
    id: user.id,
    email: user.email,
    role: user.role,
    organizationId: user.organizationId || undefined,
  };

  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  return {
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId || undefined,
    },
    accessToken,
    refreshToken,
  };
}

export function logout(): void {
  // Clear cookies handled on client/backend route level
  // This function exists for consistency; actual clearing in routes
}

export async function refreshAccessToken(refreshToken: string): Promise<{ accessToken: string }> {
  let decoded: JwtPayload;

  try {
    decoded = verifyRefreshToken(refreshToken) as JwtPayload;
  } catch {
    throw new AppError('AUTH_INVALID_TOKEN', 'Invalid or expired refresh token', 401);
  }

  const user = await prisma.user.findUnique({
    where: { id: decoded.id },
  });

  if (!user) {
    throw new AppError('AUTH_INVALID_TOKEN', 'Invalid or expired refresh token', 401);
  }

  const payload: JwtPayload = {
    id: user.id,
    email: user.email,
    role: user.role,
    organizationId: user.organizationId ?? undefined,
  };

  const newAccessToken = signAccessToken(payload);
  return { accessToken: newAccessToken };
}
