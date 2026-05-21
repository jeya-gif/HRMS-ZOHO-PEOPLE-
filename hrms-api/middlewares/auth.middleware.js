import jwt from 'jsonwebtoken';
import config from '../config/index.js';
import { query } from '../db/pool.js';
import { error } from '../utils/response.js';
import { C } from '../db/schema.js';

export async function authMiddleware(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      return error(res, 'Unauthorized - token required', 401);
    }
    const token = header.split(' ')[1];
    const decoded = jwt.verify(token, config.jwt.secret);

    const userResult = await query(
      `SELECT u.${C.users.id}, u.${C.users.email}, u.${C.users.firstName}, u.${C.users.lastName}, u.${C.users.isActive},
              e.${C.employees.id}
       FROM ${C.users.table} u
       LEFT JOIN ${C.employees.table} e ON e.${C.employees.userId} = u.${C.users.id}
       WHERE u.${C.users.id} = @userId`,
      { userId: decoded.userId }
    );
    const user = userResult.recordset[0];
    if (!user || !user.is_active) {
      return error(res, 'Unauthorized - user inactive or not found', 401);
    }

    const rolesResult = await query(
      `SELECT r.${C.roles.name}
       FROM ${C.userRoles.table} ur
       JOIN ${C.roles.table} r ON r.${C.roles.id} = ur.${C.userRoles.roleId}
       WHERE ur.${C.userRoles.userId} = @userId`,
      { userId: user.user_id }
    );
    const roles = rolesResult.recordset.map((r) => r[C.roles.name]);

    req.user = {
      userId: user.user_id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      employeeId: user.employee_id ?? null,
      roles,
    };
    next();
  } catch (err) {
    return error(res, 'Invalid or expired token', 401);
  }
}
