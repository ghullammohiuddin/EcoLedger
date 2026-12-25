import { Router } from 'express';
import { sendSuccess } from '../../lib/response';

const router = Router();

router.get('/', (_req, res) => {
  sendSuccess(res, {
    status: 'ok',
    service: 'ecoledger-backend',
    timestamp: new Date().toISOString(),
  });
});

export const healthRouter = router;
