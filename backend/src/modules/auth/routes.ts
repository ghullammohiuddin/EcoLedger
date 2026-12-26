// EcoLedger auth routes
// Owner: Role A (Platform and Security)
// POST /api/v1/auth/login, GET /api/v1/auth/me, POST /api/v1/auth/logout, POST /api/v1/auth/refresh

import { Router, Request, Response, NextFunction } from 'express';
import { login, logout, refreshAccessToken } from './service';
import { requireAuth, requireRole, requireTenant } from './middleware';
import { AppError } from '../../lib/app-error';

const router = Router();

// ---------- LOGIN ----------
/**
 * @route   POST /api/v1/auth/login
 * @desc    Login user, set httpOnly access/refresh cookies
 * @access  Public
 */
router.post('/login', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email: userEmail, password: userPassword } = req.body;
    const result = await login(userEmail, userPassword);

    // Set httpOnly cookies
    res.cookie('accessToken', result.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
      maxAge: 15 * 60 * 1000, // 15 minutes
      path: '/api/v1',
    });

    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      path: '/api/v1',
    });

    // Respond with user (no passwordHash) + meta
    const { id, email, role, organizationId } = result.user;
    res.status(200).json({
      success: true,
      data: { id, email, role, organizationId },
    });
  } catch (err: any) {
    next(err);
  }
});

// ---------- ME ----------
/**
 * @route   GET /api/v1/auth/me
 * @desc    Get current authenticated user profile
 * @access  Private
 */
router.get('/me', requireAuth, (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('AUTH_REQUIRED', 'Authentication required', 401);
  }
  const { id, email, role, organizationId } = req.user;
  res.status(200).json({
    success: true,
    data: { id, email, role, organizationId },
  });
});

// ---------- LOGOUT ----------
/**
 * @route   POST /api/v1/auth/logout
 * @desc    Clear httpOnly cookies
 * @access  Private
 */
router.post('/logout', requireAuth, (req: Request, res: Response): void => {
  // Clear cookies
  res.clearCookie('accessToken', { path: '/api/v1' });
  res.clearCookie('refreshToken', { path: '/api/v1' });

  res.status(200).json({
    success: true,
    data: { message: 'Logged out successfully' },
  });
});

// ---------- REFRESH ----------
/**
 * @route   POST /api/v1/auth/refresh
 * @desc    Refresh access token using refresh token cookie
 * @access  Private
 */
router.post('/refresh', requireAuth, async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { accessToken } = await refreshAccessToken(req.cookies?.refreshToken || '');

    // Issue new access token (keep refresh cookie as-is)
    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
      maxAge: 15 * 60 * 1000,
      path: '/api/v1',
    });

    res.status(200).json({
      success: true,
      data: { message: 'Access token refreshed' },
    });
  } catch (err: any) {
    next(err);
  }
});

export default router;