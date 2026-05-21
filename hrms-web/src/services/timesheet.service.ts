import { api } from './api';
import type { ApiResponse } from './api';

export const timesheetService = {
  create: (data: Record<string, unknown>) => api.post('/timesheets', data),
  addEntry: (id: string | number, data: Record<string, unknown>) => api.post(`/timesheets/${id}/entry`, data),
  my: () => api.get<ApiResponse<unknown[]>>('/timesheets/my'),
  team: () => api.get<ApiResponse<unknown[]>>('/timesheets/team'),
  submit: (id: string | number) => api.put(`/timesheets/${id}/submit`),
  approve: (id: string | number) => api.put(`/timesheets/${id}/approve`),
  reject: (id: string | number, reason?: string) => api.put(`/timesheets/${id}/reject`, { reason }),
};
