import { Router } from 'express';
import * as timesheetController from '../controllers/timesheet.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { roleMiddleware } from '../middlewares/role.middleware.js';
import { validate, timesheetSchema, timesheetEntrySchema } from '../utils/validators.js';

const router = Router();

router.use(authMiddleware);

router.post('/', validate(timesheetSchema), timesheetController.create);
router.post('/:id/entry', validate(timesheetEntrySchema), timesheetController.addEntry);
router.get('/my', timesheetController.getMy);
router.get('/team', roleMiddleware('Admin', 'HR', 'Manager'), timesheetController.getTeam);
router.put('/:id/submit', timesheetController.submit);
router.put('/:id/approve', roleMiddleware('Admin', 'HR', 'Manager'), timesheetController.approve);
router.put('/:id/reject', roleMiddleware('Admin', 'HR', 'Manager'), timesheetController.reject);

export default router;
