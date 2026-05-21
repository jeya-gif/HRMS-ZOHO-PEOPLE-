import { Router } from 'express';
import * as opsController from '../controllers/ops.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { roleMiddleware } from '../middlewares/role.middleware.js';
import { validate, departmentSchema, locationSchema, jobPositionSchema } from '../utils/validators.js';

const router = Router();
const adminHR = [authMiddleware, roleMiddleware('Admin', 'HR')];

// Departments
router.get('/departments', authMiddleware, opsController.departments.list);
router.post('/departments', ...adminHR, validate(departmentSchema), opsController.departments.create);
router.put('/departments/:id', ...adminHR, opsController.departments.update);
router.delete('/departments/:id', ...adminHR, opsController.departments.remove);

// Locations
router.get('/locations', authMiddleware, opsController.locations.list);
router.post('/locations', ...adminHR, validate(locationSchema), opsController.locations.create);
router.put('/locations/:id', ...adminHR, opsController.locations.update);
router.delete('/locations/:id', ...adminHR, opsController.locations.remove);

// Job Positions
router.get('/jobpositions', authMiddleware, opsController.jobPositions.list);
router.post('/jobpositions', ...adminHR, validate(jobPositionSchema), opsController.jobPositions.create);
router.put('/jobpositions/:id', ...adminHR, opsController.jobPositions.update);
router.delete('/jobpositions/:id', ...adminHR, opsController.jobPositions.remove);

export default router;
