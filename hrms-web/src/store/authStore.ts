import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type User = {
  user_id: number;
  email: string;
  first_name: string;
  last_name: string;
  employee_id?: number | null;
  roles: string[];
  employee?: Record<string, unknown> | null;
};

type AuthState = {
  token: string | null;
  user: User | null;
  setAuth: (token: string, user: User) => void;
  setUser: (user: User) => void;
  logout: () => void;
  hasRole: (...roles: string[]) => boolean;
  primaryRole: () => string;
};

const rolePriority: Record<string, number> = {
  Admin: 4,
  HR: 3,
  Manager: 2,
  Employee: 1,
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      setAuth: (token, user) => set({ token, user }),
      setUser: (user) => set({ user }),
      logout: () => set({ token: null, user: null }),
      hasRole: (...roles) => {
        const userRoles = get().user?.roles || [];
        return roles.some((r) => userRoles.includes(r));
      },
      primaryRole: () => {
        const roles = get().user?.roles || ['Employee'];
        return roles.reduce((a, b) =>
          (rolePriority[a] || 0) >= (rolePriority[b] || 0) ? a : b
        );
      },
    }),
    { name: 'hrms-auth' }
  )
);
