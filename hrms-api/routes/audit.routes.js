import { Router } from 'express';
import { getAuditLogs } from '../services/audit.service.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { roleMiddleware } from '../middlewares/role.middleware.js';
import { success } from '../utils/response.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.get(
  '/logs',
  authMiddleware,
  roleMiddleware('Admin', 'HR'),
  asyncHandler(async (req, res) => {
    const logs = await getAuditLogs(parseInt(req.query.limit || '50', 10));
    return success(res, logs);
  })
);

export default router;
