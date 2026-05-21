import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { roleMiddleware } from '../middlewares/role.middleware.js';
import { validate, loginSchema, registerSchema } from '../utils/validators.js';

const router = Router();

router.post('/login', validate(loginSchema), authController.login);
router.post(
  '/register',
  authMiddleware,
  roleMiddleware('Admin'),
  validate(registerSchema),
  authController.register
);
router.get('/me', authMiddleware, authController.me);

export default router;
