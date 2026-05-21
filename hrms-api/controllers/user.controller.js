import * as userService from '../services/user.service.js';
import { success } from '../utils/response.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { paramId } from '../utils/params.js';

export const getUsers = asyncHandler(async (req, res) => {
  const users = await userService.getAllUsers();
  return success(res, users);
});

export const getUser = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(paramId(req.params.id));
  return success(res, user);
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await userService.updateUser(paramId(req.params.id), req.body);
  return success(res, user, 'User updated');
});

export const updateStatus = asyncHandler(async (req, res) => {
  const user = await userService.setUserStatus(paramId(req.params.id), req.body.is_active !== false);
  return success(res, user, 'User status updated');
});

export const assignRole = asyncHandler(async (req, res) => {
  const user = await userService.assignRole(
    paramId(req.params.id),
    req.body.role_name,
    req.user.userId,
    req.ip
  );
  return success(res, user, 'Role assigned');
});
