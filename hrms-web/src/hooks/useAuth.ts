import { useEffect } from 'react';
import { authService } from '../services/auth.service';
import { useAuthStore } from '../store/authStore';

export function useAuthBootstrap() {
  const { token, setUser, logout } = useAuthStore();

  useEffect(() => {
    if (!token) return;
    authService
      .me()
      .then((res) => setUser(res.data.data))
      .catch(() => logout());
  }, [token, setUser, logout]);
}
