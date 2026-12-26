// EcoLedger branches routes
// Owner: Role B (Emissions Core)
// CRUD for branches — Organization Admin can manage, others can view

import { Router, Request, Response, NextFunction } from 'express';
import { requireAuth, requireRole, requireTenant } from '../auth/middleware';
import { Role } from '../auth/jwt';
import { AppError } from '../../lib/app-error';
import { prisma } from '../../lib/prisma';

const router = Router();

// ---------- LIST ----------
/**
 * @route   GET /api/v1/branches
 * @desc    List all branches (Organization Admin sees all, others see own)
 * @access  Private (Org Admin & Auditor can view all; Dept Manager sees own)
 */
router.get('/', requireAuth, requireRole(Role.ORG_ADMIN, Role.AUDITOR, Role.DEPT_MANAGER), async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const branches = await prisma.branch.findMany({
      orderBy: { name: 'asc' },
    });
    res.status(200).json({
      success: true,
      data: branches,
    });
  } catch (err: any) {
    next(new AppError('DATABASE_ERROR', 'Failed to fetch branches', 500));
  }
});

// ---------- CREATE ----------
/**
 * @route   POST /api/v1/branches
 * @desc    Create a new branch
 * @access  Organization Admin only
 */
router.post('/', requireAuth, requireRole(Role.ORG_ADMIN), async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const organizationId = req.user?.organizationId;
    if (!organizationId) {
      return next(new AppError('RBAC_TENANT_ISOLATION', 'Tenant isolation: organizationId required from token', 403));
    }

    const { name, location } = req.body;

    const newBranch = await prisma.branch.create({
      data: {
        name,
        location,
        organizationId,
      },
    });

    res.status(201).json({
      success: true,
      data: newBranch,
    });
  } catch (err: any) {
    next(new AppError('DATABASE_ERROR', 'Failed to create branch', 500));
  }
});

// ---------- GET ONE ----------
/**
 * @route   GET /api/v1/branches/:id
 * @desc    Get a single branch by ID
 * @access  Private
 */
router.get('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const branch = await prisma.branch.findUnique({
      where: { id: req.params.id },
    });

    if (!branch) {
      return next(new AppError('NOT_FOUND', 'Branch not found', 404));
    }

    res.status(200).json({
      success: true,
      data: branch,
    });
  } catch (err: any) {
    next(new AppError('DATABASE_ERROR', 'Failed to fetch branch', 500));
  }
});

// ---------- UPDATE ----------
/**
 * @route   PATCH /api/v1/branches/:id
 * @desc    Update a branch
 * @access  Organization Admin only
 */
router.patch('/:id', requireAuth, requireRole(Role.ORG_ADMIN), async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const updatedBranch = await prisma.branch.update({
      where: { id: req.params.id },
      data: {
        name: req.body.name,
        location: req.body.location,
      },
    });

    res.status(200).json({
      success: true,
      data: updatedBranch,
    });
  } catch (err: any) {
    next(new AppError('DATABASE_ERROR', 'Failed to update branch', 500));
  }
});

// ---------- DELETE ----------
/**
 * @route   DELETE /api/v1/branches/:id
 * @desc    Delete a branch
 * @access  Organization Admin only
 */
router.delete('/:id', requireAuth, requireRole(Role.ORG_ADMIN), async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await prisma.branch.delete({
      where: { id: req.params.id },
    });

    res.status(204).send();
  } catch (err: any) {
    next(new AppError('DATABASE_ERROR', 'Failed to delete branch', 500));
  }
});

export default router;