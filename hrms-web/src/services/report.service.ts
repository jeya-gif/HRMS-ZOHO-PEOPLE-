import { api } from './api';
import type { ApiResponse } from './api';

export const reportService = {
  attendanceMy: (from?: string, to?: string) =>
    api.get<ApiResponse<unknown[]>>('/attendance/my', { params: { from, to } }),
  attendanceTeam: (from?: string, to?: string) =>
    api.get<ApiResponse<unknown[]>>('/attendance/team', { params: { from, to } }),
  attendanceAll: (params?: Record<string, string>) =>
    api.get<ApiResponse<unknown[]>>('/attendance/all', { params }),
  checkIn: () => api.post('/attendance/checkin'),
  checkOut: () => api.post('/attendance/checkout'),
  departments: () => api.get<ApiResponse<unknown[]>>('/departments'),
  locations: () => api.get<ApiResponse<unknown[]>>('/locations'),
  jobPositions: () => api.get<ApiResponse<unknown[]>>('/jobpositions'),
  auditLogs: (limit = 50) => api.get<ApiResponse<unknown[]>>('/audit/logs', { params: { limit } }),
  documentsMy: () => api.get<ApiResponse<unknown[]>>('/documents/my'),
  documentsAll: () => api.get<ApiResponse<unknown[]>>('/documents/all'),
};
