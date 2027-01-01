import {
  signAccessToken,
  signRefreshToken,
  signPurposeToken,
  verifyPurposeToken,
  JwtPayload,
  verifyRefreshToken,
} from './auth.jwt';
import { prisma } from '../../lib/prisma';
import { AppError } from '../../lib/app-error';
import { env } from '../../config/env';
import { sendMail } from '../../lib/mailer';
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

  // Block login until the email is verified (registration sends a
  // verification email; the verify-email endpoint flips this flag).
  if (!user.emailVerified) {
    throw new AppError(
      'EMAIL_NOT_VERIFIED',
      'Email not verified. Check your inbox for the verification link.',
      403
    );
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

  if (!user.isActive) {
    throw new AppError('AUTH_USER_INACTIVE', 'User account is deactivated', 401);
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

// ---------- Registration + email verification ----------

const EMAIL_VERIFY_TTL = '24h';
const PASSWORD_RESET_TTL = '1h';

export interface RegisterResult {
  id: string;
  email: string;
  name: string;
  role: string;
  organizationId: string;
}

export async function register(input: {
  name: string;
  email: string;
  password: string;
  organizationName: string;
  industry?: string;
}): Promise<RegisterResult> {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new AppError('AUTH_EMAIL_TAKEN', 'An account with this email already exists', 409);
  }

  const passwordHash = await bcrypt.hash(input.password, 10);

  // Creating the organization and its first admin must succeed or fail together.
  const { user } = await prisma.$transaction(async (tx) => {
    const organization = await tx.organization.create({
      data: { name: input.organizationName, industry: input.industry },
    });

    const createdUser = await tx.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash,
        role: 'ORG_ADMIN',
        organizationId: organization.id,
        emailVerified: false,
      },
    });

    return { user: createdUser };
  });

  const token = signPurposeToken({ id: user.id, email: user.email }, 'email-verify', EMAIL_VERIFY_TTL);
  const verifyUrl = `${env.FRONTEND_URL}/verify-email?token=${encodeURIComponent(token)}`;

  try {
    await sendMail({
      to: user.email,
      subject: 'Verify your EcoLedger email',
      text: `Hi ${user.name}, confirm your EcoLedger account by opening this link (valid for 24 hours): ${verifyUrl}`,
      html: `<p>Hi ${user.name},</p><p>Confirm your EcoLedger account by clicking the link below (valid for 24 hours):</p><p><a href="${verifyUrl}">Verify my email</a></p>`,
    });
  } catch (error) {
    // Registration already succeeded; a mail hiccup must not lose the new account.
    console.error('[auth] Failed to send verification email:', error);
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    organizationId: user.organizationId as string,
  };
}

export async function verifyEmail(token: string): Promise<{ message: string }> {
  const payload = verifyPurposeToken(token, 'email-verify');

  const user = await prisma.user.findUnique({ where: { id: payload.id } });
  if (!user) {
    throw new AppError('AUTH_INVALID_TOKEN', 'Invalid or expired token', 400);
  }

  if (!user.emailVerified) {
    await prisma.user.update({
      where: { id: user.id },
      data: { emailVerified: true },
    });
  }

  return { message: 'Email verified successfully' };
}

// ---------- Forgot / reset password ----------

export async function forgotPassword(email: string): Promise<void> {
  const user = await prisma.user.findUnique({ where: { email } });

  // Never reveal whether the email exists: silently stop when there is no account.
  if (!user) {
    return;
  }

  const token = signPurposeToken({ id: user.id, email: user.email }, 'password-reset', PASSWORD_RESET_TTL);
  const resetUrl = `${env.FRONTEND_URL}/reset-password?token=${encodeURIComponent(token)}`;

  try {
    await sendMail({
      to: user.email,
      subject: 'Reset your EcoLedger password',
      text: `Hi ${user.name}, reset your EcoLedger password using this link (valid for 1 hour): ${resetUrl}`,
      html: `<p>Hi ${user.name},</p><p>Reset your EcoLedger password by clicking the link below (valid for 1 hour):</p><p><a href="${resetUrl}">Reset my password</a></p>`,
    });
  } catch (error) {
    console.error('[auth] Failed to send password reset email:', error);
  }
}

export async function resetPassword(token: string, password: string): Promise<{ message: string }> {
  const payload = verifyPurposeToken(token, 'password-reset');

  const user = await prisma.user.findUnique({ where: { id: payload.id } });
  if (!user) {
    throw new AppError('AUTH_INVALID_TOKEN', 'Invalid or expired token', 400);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash },
  });

  return { message: 'Password reset successfully' };
}
