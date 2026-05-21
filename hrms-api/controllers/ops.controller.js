import * as opsService from '../services/ops.service.js';
import { success } from '../utils/response.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { paramInt } from '../utils/params.js';
import { mapDepartment, mapLocation, mapJobPosition } from '../utils/mapRows.js';

const crud = (service) => ({
  list: asyncHandler(async (req, res) => success(res, await service.getAll())),
  create: asyncHandler(async (req, res) => success(res, await service.create(req.body), 'Created', 201)),
  update: asyncHandler(async (req, res) =>
    success(res, await service.update(parseInt(req.params.id, 10), req.body), 'Updated')
  ),
  remove: asyncHandler(async (req, res) => {
    await service.remove(parseInt(req.params.id, 10));
    return success(res, null, 'Deleted');
  }),
});

export const departments = {
  list: asyncHandler(async (req, res) => {
    const rows = await opsService.getDepartments();
    return success(res, rows.map(mapDepartment));
  }),
  create: asyncHandler(async (req, res) =>
    success(res, mapDepartment(await opsService.createDepartment(req.body)), 'Created', 201)
  ),
  update: asyncHandler(async (req, res) =>
    success(res, mapDepartment(await opsService.updateDepartment(paramInt(req.params.id), req.body)))
  ),
  remove: asyncHandler(async (req, res) => {
    await opsService.deleteDepartment(paramInt(req.params.id));
    return success(res, null, 'Deleted');
  }),
};

export const locations = {
  list: asyncHandler(async (req, res) => {
    const rows = await opsService.getLocations();
    return success(res, rows.map(mapLocation));
  }),
  create: asyncHandler(async (req, res) =>
    success(res, mapLocation(await opsService.createLocation(req.body)), 'Created', 201)
  ),
  update: asyncHandler(async (req, res) =>
    success(res, mapLocation(await opsService.updateLocation(paramInt(req.params.id), req.body)))
  ),
  remove: asyncHandler(async (req, res) => {
    await opsService.deleteLocation(paramInt(req.params.id));
    return success(res, null, 'Deleted');
  }),
};

export const jobPositions = {
  list: asyncHandler(async (req, res) => {
    const rows = await opsService.getJobPositions();
    return success(res, rows.map(mapJobPosition));
  }),
  create: asyncHandler(async (req, res) =>
    success(res, mapJobPosition(await opsService.createJobPosition(req.body)), 'Created', 201)
  ),
  update: asyncHandler(async (req, res) =>
    success(res, mapJobPosition(await opsService.updateJobPosition(paramInt(req.params.id), req.body)))
  ),
  remove: asyncHandler(async (req, res) => {
    await opsService.deleteJobPosition(paramInt(req.params.id));
    return success(res, null, 'Deleted');
  }),
};
