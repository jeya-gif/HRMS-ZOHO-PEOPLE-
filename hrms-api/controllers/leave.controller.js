import * as leaveService from '../services/leave.service.js';
import { success } from '../utils/response.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { paramId, paramInt } from '../utils/params.js';
import { mapLeaveRequests, mapLeaveType } from '../utils/mapRows.js';

export const getTypes = asyncHandler(async (req, res) => {
  const rows = await leaveService.getLeaveTypes();
  return success(res, rows.map(mapLeaveType));
});
export const createType = asyncHandler(async (req, res) =>
  success(res, mapLeaveType(await leaveService.createLeaveType(req.body)), 'Created', 201)
);
export const updateType = asyncHandler(async (req, res) =>
  success(res, mapLeaveType(await leaveService.updateLeaveType(paramId(req.params.id), req.body)))
);
export const deleteType = asyncHandler(async (req, res) => {
  await leaveService.deleteLeaveType(paramId(req.params.id));
  return success(res, null, 'Deleted');
});

export const allocateBalance = asyncHandler(async (req, res) =>
  success(res, await leaveService.allocateBalance(req.body), 'Balance allocated')
);
export const getBalance = asyncHandler(async (req, res) =>
  success(
    res,
    await leaveService.getBalance(paramId(req.params.employeeId), paramInt(req.params.year))
  )
);

export const createRequest = asyncHandler(async (req, res) => {
  if (!req.user.employeeId) {
    return res.status(400).json({
      success: false,
      message: 'Employee profile required. Contact HR to link your user to an employee record.',
    });
  }
  const data = await leaveService.createLeaveRequest(req.user.employeeId, req.body);
  return success(res, mapLeaveRequests([data])[0], 'Leave request submitted', 201);
});

export const getMyRequests = asyncHandler(async (req, res) =>
  success(res, mapLeaveRequests(await leaveService.getMyLeaveRequests(req.user.employeeId)))
);

export const getTeamRequests = asyncHandler(async (req, res) =>
  success(res, mapLeaveRequests(await leaveService.getTeamLeaveRequests(req.user.employeeId)))
);

export const getAllRequests = asyncHandler(async (req, res) =>
  success(res, mapLeaveRequests(await leaveService.getAllLeaveRequests({ status: req.query.status })))
);

export const approve = asyncHandler(async (req, res) =>
  success(
    res,
    mapLeaveRequests([await leaveService.approveLeave(paramId(req.params.id), req.user.employeeId, req.user.userId, req.ip)])[0],
    'Leave approved'
  )
);

export const reject = asyncHandler(async (req, res) =>
  success(
    res,
    mapLeaveRequests([await leaveService.rejectLeave(paramId(req.params.id), req.body.reason, req.user.userId, req.ip)])[0],
    'Leave rejected'
  )
);
