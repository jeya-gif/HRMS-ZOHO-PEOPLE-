import * as attendanceService from '../services/attendance.service.js';
import { success, error } from '../utils/response.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const checkIn = asyncHandler(async (req, res) => {
  if (!req.user.employeeId) return error(res, 'Employee profile required', 400);
  return success(res, await attendanceService.checkIn(req.user.employeeId), 'Checked in');
});

export const checkOut = asyncHandler(async (req, res) => {
  if (!req.user.employeeId) return error(res, 'Employee profile required', 400);
  return success(res, await attendanceService.checkOut(req.user.employeeId), 'Checked out');
});

export const getMy = asyncHandler(async (req, res) =>
  success(
    res,
    await attendanceService.getMyAttendance(req.user.employeeId, req.query.from, req.query.to)
  )
);

export const getTeam = asyncHandler(async (req, res) =>
  success(
    res,
    await attendanceService.getTeamAttendance(req.user.employeeId, req.query.from, req.query.to)
  )
);

export const getAll = asyncHandler(async (req, res) =>
  success(
    res,
    await attendanceService.getAllAttendance({
      employee_id: req.query.employee_id || null,
      from: req.query.from,
      to: req.query.to,
      status: req.query.status,
    })
  )
);
