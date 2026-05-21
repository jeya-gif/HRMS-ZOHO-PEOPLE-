import { Router } from 'express';
import * as attendanceController from '../controllers/attendance.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { roleMiddleware } from '../middlewares/role.middleware.js';

const router = Router();

router.use(authMiddleware);

router.post('/checkin', attendanceController.checkIn);
router.post('/checkout', attendanceController.checkOut);
router.get('/my', attendanceController.getMy);
router.get('/team', roleMiddleware('Admin', 'HR', 'Manager'), attendanceController.getTeam);
router.get('/all', roleMiddleware('Admin', 'HR'), attendanceController.getAll);

export default router;
