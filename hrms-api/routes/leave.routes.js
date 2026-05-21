import { Router } from 'express';
import * as leaveController from '../controllers/leave.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { roleMiddleware } from '../middlewares/role.middleware.js';
import { validate, leaveTypeSchema, leaveBalanceSchema, leaveRequestSchema } from '../utils/validators.js';

const router = Router();

router.use(authMiddleware);

router.get('/types', leaveController.getTypes);
router.post('/types', roleMiddleware('Admin', 'HR'), validate(leaveTypeSchema), leaveController.createType);
router.put('/types/:id', roleMiddleware('Admin', 'HR'), leaveController.updateType);
router.delete('/types/:id', roleMiddleware('Admin', 'HR'), leaveController.deleteType);

router.post('/balances/allocate', roleMiddleware('Admin', 'HR'), validate(leaveBalanceSchema), leaveController.allocateBalance);
router.get('/balances/:employeeId/:year', leaveController.getBalance);

router.post('/request', validate(leaveRequestSchema), leaveController.createRequest);
router.get('/request/my', leaveController.getMyRequests);
router.get('/request/team', roleMiddleware('Admin', 'HR', 'Manager'), leaveController.getTeamRequests);
router.get('/request/all', roleMiddleware('Admin', 'HR'), leaveController.getAllRequests);
router.put('/request/:id/approve', roleMiddleware('Admin', 'HR', 'Manager'), leaveController.approve);
router.put('/request/:id/reject', roleMiddleware('Admin', 'HR', 'Manager'), leaveController.reject);

export default router;
