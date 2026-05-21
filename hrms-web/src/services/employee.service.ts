import { api } from './api';
import type { ApiResponse } from './api';

export const employeeService = {
  list: () => api.get<ApiResponse<unknown[]>>('/employees'),
  get: (id: number) => api.get<ApiResponse<unknown>>(`/employees/${id}`),
  create: (data: Record<string, unknown>) => api.post('/employees', data),
  update: (id: number, data: Record<string, unknown>) => api.put(`/employees/${id}`, data),
  team: (managerId: number) => api.get<ApiResponse<unknown[]>>(`/employees/manager/${managerId}/team`),
  dashboardStats: () => api.get<ApiResponse<Record<string, unknown>>>('/employees/stats/dashboard'),
};
