import * as timesheetService from '../services/timesheet.service.js';
import { success, error } from '../utils/response.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { paramId } from '../utils/params.js';

export const create = asyncHandler(async (req, res) => {
  if (!req.user.employeeId) return error(res, 'Employee profile required', 400);
  return success(res, await timesheetService.createTimesheet(req.user.employeeId, req.body), 'Created', 201);
});

export const addEntry = asyncHandler(async (req, res) =>
  success(
    res,
    await timesheetService.addEntry(paramId(req.params.id), req.user.employeeId, req.body),
    'Entry added'
  )
);

export const getMy = asyncHandler(async (req, res) =>
  success(res, await timesheetService.getMyTimesheets(req.user.employeeId))
);

export const getTeam = asyncHandler(async (req, res) =>
  success(res, await timesheetService.getTeamTimesheets(req.user.employeeId))
);

export const submit = asyncHandler(async (req, res) =>
  success(res, await timesheetService.submitTimesheet(paramId(req.params.id), req.user.employeeId), 'Submitted')
);

export const approve = asyncHandler(async (req, res) =>
  success(
    res,
    await timesheetService.approveTimesheet(paramId(req.params.id), req.user.employeeId, req.user.userId, req.ip),
    'Approved'
  )
);

export const reject = asyncHandler(async (req, res) =>
  success(
    res,
    await timesheetService.rejectTimesheet(paramId(req.params.id), req.body.reason, req.user.userId, req.ip),
    'Rejected'
  )
);
