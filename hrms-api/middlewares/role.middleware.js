import { error } from '../utils/response.js';

const roleHierarchy = {
  Admin: 4,
  HR: 3,
  Manager: 2,
  Employee: 1,
};

export function roleMiddleware(...allowedRoles) {
  return (req, res, next) => {
    const userRoles = req.user?.roles || [];
    const hasAccess = allowedRoles.some((role) => userRoles.includes(role));
    if (!hasAccess) {
      return error(res, 'Forbidden - insufficient permissions', 403);
    }
    next();
  };
}

export function hasRole(user, role) {
  return (user?.roles || []).includes(role);
}

export function isAdminOrHR(user) {
  return hasRole(user, 'Admin') || hasRole(user, 'HR');
}

export function isManagerOrAbove(user) {
  return hasRole(user, 'Admin') || hasRole(user, 'HR') || hasRole(user, 'Manager');
}

export function getPrimaryRole(roles) {
  if (!roles?.length) return 'Employee';
  return roles.reduce((a, b) => (roleHierarchy[a] > roleHierarchy[b] ? a : b), roles[0]);
}
