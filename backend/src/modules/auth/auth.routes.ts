import { Router, Request, Response, NextFunction } from 'express';
import {
  login,
  refreshAccessToken,
  register,
  verifyEmail,
  forgotPassword,
  resetPassword,
} from './auth.service';
import { requireAuth } from './auth.middleware';
import { validateBody } from '../../middleware/validate';
import { authLimiter } from '../../middleware/rate-limit';
import {
  loginSchema,
  registerSchema,
  verifyEmailSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from './auth.schema';
import { AppError } from '../../lib/app-error';

const router = Router();

// ---------- LOGIN ----------
/**
 * @route   POST /api/v1/auth/login
 * @desc    Login user, set httpOnly access/refresh cookies
 * @access  Public
 */
router.post('/login', authLimiter, validateBody(loginSchema), async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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
  } catch (error) {
    next(error);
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
router.post('/refresh', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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
  } catch (error) {
    next(error);
  }
});

// ---------- REGISTER ----------
/**
 * @route   POST /api/v1/auth/register
 * @desc    Create an organization and its first ORG_ADMIN user, send a verification email
 * @access  Public
 */
router.post('/register', authLimiter, validateBody(registerSchema), async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = await register(req.body);
    res.status(201).json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// ---------- VERIFY EMAIL ----------
/**
 * @route   POST /api/v1/auth/verify-email
 * @desc    Confirm the user's email using the token from the verification link
 * @access  Public
 */
router.post('/verify-email', authLimiter, validateBody(verifyEmailSchema), async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = await verifyEmail(req.body.token);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// ---------- FORGOT PASSWORD ----------
/**
 * @route   POST /api/v1/auth/forgot-password
 * @desc    Send a password reset link if the email belongs to an account (always 200)
 * @access  Public
 */
router.post('/forgot-password', authLimiter, validateBody(forgotPasswordSchema), async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await forgotPassword(req.body.email);
    res.status(200).json({
      success: true,
      data: { message: 'If that email exists, a password reset link has been sent' },
    });
  } catch (error) {
    next(error);
  }
});

// ---------- RESET PASSWORD ----------
/**
 * @route   POST /api/v1/auth/reset-password
 * @desc    Set a new password using the token from the reset link
 * @access  Public
 */
router.post('/reset-password', authLimiter, validateBody(resetPasswordSchema), async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = await resetPassword(req.body.token, req.body.password);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

export default router;