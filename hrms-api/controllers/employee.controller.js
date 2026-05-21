import * as employeeService from '../services/employee.service.js';
import { success } from '../utils/response.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { paramId } from '../utils/params.js';

export const getEmployees = asyncHandler(async (req, res) => {
  const data = await employeeService.getAllEmployees();
  return success(res, data);
});

export const getEmployee = asyncHandler(async (req, res) => {
  const data = await employeeService.getEmployeeById(paramId(req.params.id));
  return success(res, data);
});

export const createEmployee = asyncHandler(async (req, res) => {
  const data = await employeeService.createEmployee(req.body, req.user.userId, req.ip);
  return success(res, data, 'Employee created', 201);
});

export const updateEmployee = asyncHandler(async (req, res) => {
  const data = await employeeService.updateEmployee(
    paramId(req.params.id),
    req.body,
    req.user.userId,
    req.ip
  );
  return success(res, data, 'Employee updated');
});

export const getTeam = asyncHandler(async (req, res) => {
  const data = await employeeService.getTeamByManager(paramId(req.params.managerId));
  return success(res, data);
});

export const getStats = asyncHandler(async (req, res) => {
  const data = await employeeService.getDashboardStats();
  return success(res, data);
});
