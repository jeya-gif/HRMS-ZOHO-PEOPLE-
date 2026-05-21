import { api } from './api';
import type { ApiResponse } from './api';

export const leaveService = {
  types: () => api.get<ApiResponse<unknown[]>>('/leaves/types'),
  createType: (data: Record<string, unknown>) => api.post('/leaves/types', data),
  myRequests: () => api.get<ApiResponse<unknown[]>>('/leaves/request/my'),
  teamRequests: () => api.get<ApiResponse<unknown[]>>('/leaves/request/team'),
  allRequests: (status?: string) =>
    api.get<ApiResponse<unknown[]>>('/leaves/request/all', { params: { status } }),
  request: (data: Record<string, unknown>) => api.post('/leaves/request', data),
  approve: (id: string | number) => api.put(`/leaves/request/${id}/approve`),
  reject: (id: string | number, reason?: string) => api.put(`/leaves/request/${id}/reject`, { reason }),
  balance: (employeeId: string | number, year: number) =>
    api.get<ApiResponse<unknown[]>>(`/leaves/balances/${employeeId}/${year}`),
  allocate: (data: Record<string, unknown>) => api.post('/leaves/balances/allocate', data),
};
