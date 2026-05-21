import { Router } from 'express';
import * as employeeController from '../controllers/employee.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { roleMiddleware } from '../middlewares/role.middleware.js';
import { validate, employeeSchema } from '../utils/validators.js';

const router = Router();

router.use(authMiddleware);

router.get('/stats/dashboard', roleMiddleware('Admin', 'HR'), employeeController.getStats);
router.get('/manager/:managerId/team', roleMiddleware('Admin', 'HR', 'Manager'), employeeController.getTeam);
router.get('/', roleMiddleware('Admin', 'HR', 'Manager'), employeeController.getEmployees);
router.get('/:id', employeeController.getEmployee);
router.post('/', roleMiddleware('Admin', 'HR'), validate(employeeSchema), employeeController.createEmployee);
router.put('/:id', roleMiddleware('Admin', 'HR'), employeeController.updateEmployee);

export default router;
