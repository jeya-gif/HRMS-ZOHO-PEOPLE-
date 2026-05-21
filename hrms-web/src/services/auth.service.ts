import { api } from './api';
import type { ApiResponse } from './api';
import type { User } from '../store/authStore';

export const authService = {
  login: (email: string, password: string) =>
    api.post<ApiResponse<{ token: string; user: User }>>('/auth/login', { email, password }),
  me: () => api.get<ApiResponse<User>>('/auth/me'),
  register: (data: Record<string, unknown>) =>
    api.post<ApiResponse<{ user_id: number }>>('/auth/register', data),
};
