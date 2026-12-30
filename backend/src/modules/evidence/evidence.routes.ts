import { Router, Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { validateParams, validateQuery } from '../../middleware/validate';
import { AppError } from '../../lib/app-error';
import { Role } from '../auth/auth.jwt';
import { requireAuth, requireRole, requireTenant } from '../auth/auth.middleware';
import * as evidenceController from './evidence.controller';
import {
  consumptionRecordIdParamSchema,
  deleteEvidenceParamsSchema,
  listEvidenceQuerySchema,
  isAllowedFileType,
  MAX_FILE_SIZE_BYTES,
} from './evidence.schema';

export const evidenceRouter = Router();

evidenceRouter.use(requireAuth, requireTenant);

const upload = multer({ storage: multer.memoryStorage() });

const VIEW_ROLES = [
  Role.ORG_ADMIN,
  Role.SUSTAINABILITY_MANAGER,
  Role.DEPT_MANAGER,
  Role.AUDITOR,
];

// The service enforces the stricter rule (uploader or auditor only).
const REMOVE_ROLES = VIEW_ROLES;

function validateUploadedFile(req: Request, _res: Response, next: NextFunction): void {
  const file = (req as Request & { file?: { mimetype?: string; size?: number } }).file;
  if (!file) {
    next(new AppError('FILE_REQUIRED', 'No file provided', 400));
    return;
  }
  if (!isAllowedFileType(file.mimetype ?? '')) {
    next(
      new AppError(
        'FILE_TYPE_NOT_ALLOWED',
        'File type not allowed. Allowed types: image/jpeg, image/png, application/pdf',
        400
      )
    );
    return;
  }
  if (typeof file.size !== 'number' || file.size > MAX_FILE_SIZE_BYTES) {
    next(
      new AppError(
        'FILE_TOO_LARGE',
        `File must be at most ${MAX_FILE_SIZE_BYTES} bytes`,
        400
      )
    );
    return;
  }
  next();
}

evidenceRouter.post(
  '/:id/evidence',
  requireRole(...VIEW_ROLES),
  validateParams(consumptionRecordIdParamSchema),
  upload.single('file'),
  validateUploadedFile,
  evidenceController.upload
);

evidenceRouter.get(
  '/:id/evidence',
  requireRole(...VIEW_ROLES),
  validateParams(consumptionRecordIdParamSchema),
  validateQuery(listEvidenceQuerySchema),
  evidenceController.list
);

evidenceRouter.delete(
  '/:id/evidence/:evidenceId',
  requireRole(...REMOVE_ROLES),
  validateParams(deleteEvidenceParamsSchema),
  evidenceController.remove
);

export default evidenceRouter;
