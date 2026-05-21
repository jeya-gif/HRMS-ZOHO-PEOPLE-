import * as authService from '../services/auth.service.js';
import { logAudit } from '../services/audit.service.js';
import { success, error } from '../utils/response.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body.email, req.body.password);
  return success(res, result, 'Login successful');
});

export const register = asyncHandler(async (req, res) => {
  const result = await authService.registerUser(req.body);
  await logAudit({
    userId: req.user.userId,
    action: 'USER_REGISTERED',
    entityType: 'core.Users',
    entityId: result.user_id,
    details: { email: req.body.email, role: req.body.role_name },
    ipAddress: req.ip,
  });
  return success(res, result, 'User registered', 201);
});

export const me = asyncHandler(async (req, res) => {
  const user = await authService.getMe(req.user.userId);
  return success(res, user);
});
