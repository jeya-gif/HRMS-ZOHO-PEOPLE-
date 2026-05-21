import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

export function PermissionsGuard({
  roles,
  children,
}: {
  roles: string[];
  children: React.ReactNode;
}) {
  const { token, hasRole } = useAuthStore();
  if (!token) return <Navigate to="/login" replace />;
  if (!roles.some((r) => hasRole(r))) return <Navigate to="/" replace />;
  return <>{children}</>;
}
