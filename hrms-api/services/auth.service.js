import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import config from '../config/index.js';
import { query } from '../db/pool.js';
import { C } from '../db/schema.js';
import { newId } from '../db/ids.js';
import { mapEmployee } from '../utils/mapRows.js';

const U = C.users;
const R = C.roles;
const UR = C.userRoles;
const E = C.employees;

export async function findUserByEmail(email) {
  const result = await query(
    `SELECT u.*, e.${E.id} AS employee_id
     FROM ${U.table} u
     LEFT JOIN ${E.table} e ON e.${E.userId} = u.${U.id}
     WHERE u.${U.email} = @email`,
    { email }
  );
  return result.recordset[0];
}

export async function getUserRoles(userId) {
  const result = await query(
    `SELECT r.${R.id}, r.${R.name}
     FROM ${UR.table} ur
     JOIN ${R.table} r ON r.${R.id} = ur.${UR.roleId}
     WHERE ur.${UR.userId} = @userId`,
    { userId }
  );
  return result.recordset;
}

export async function login(email, password) {
  const user = await findUserByEmail(email);
  if (!user || !user.is_active) {
    throw Object.assign(new Error('Invalid credentials'), { status: 401 });
  }
  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    throw Object.assign(new Error('Invalid credentials'), { status: 401 });
  }
  const roles = await getUserRoles(user.user_id);
  const roleNames = roles.map((r) => r.name);
  const token = jwt.sign(
    { userId: user.user_id, email: user.email, roles: roleNames },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );
  return {
    token,
    user: {
      user_id: user.user_id,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      employee_id: user.employee_id ?? null,
      roles: roleNames,
    },
  };
}

export async function registerUser(data) {
  const existing = await findUserByEmail(data.email);
  if (existing) {
    throw Object.assign(new Error('Email already registered'), { status: 409 });
  }
  const userId = newId();
  const hash = await bcrypt.hash(data.password, 10);
  await query(
    `INSERT INTO ${U.table} (${U.id}, ${U.email}, ${U.password}, ${U.firstName}, ${U.lastName})
     VALUES (@userId, @email, @passwordHash, @firstName, @lastName)`,
    {
      userId,
      email: data.email,
      passwordHash: hash,
      firstName: data.first_name,
      lastName: data.last_name,
    }
  );
  const roleResult = await query(
    `SELECT ${R.id} FROM ${R.table} WHERE ${R.name} = @roleName OR ${R.slug} = @roleSlug`,
    { roleName: data.role_name || 'Employee', roleSlug: (data.role_name || 'Employee').toLowerCase() }
  );
  const roleId = roleResult.recordset[0]?.role_id;
  if (roleId) {
    await query(
      `INSERT INTO ${UR.table} (${UR.userId}, ${UR.roleId}) VALUES (@userId, @roleId)`,
      { userId, roleId }
    );
  }
  return { user_id: userId };
}

export async function getMe(userId) {
  const user = await findUserByEmail(
    (await query(`SELECT ${U.email} FROM ${U.table} WHERE ${U.id} = @userId`, { userId })).recordset[0]
      ?.email
  );
  if (!user) throw Object.assign(new Error('User not found'), { status: 404 });
  const roles = await getUserRoles(userId);
  let employee = null;
  if (user.employee_id) {
    const empResult = await query(
      `SELECT e.*, d.${C.departments.name} AS department_name, l.${C.locations.name} AS location_name,
              jp.${C.jobPositions.title} AS position_title
       FROM ${E.table} e
       LEFT JOIN ${C.departments.table} d ON d.${C.departments.id} = e.${E.departmentId}
       LEFT JOIN ${C.locations.table} l ON l.${C.locations.id} = e.${E.locationId}
       LEFT JOIN ${C.jobPositions.table} jp ON jp.${C.jobPositions.id} = e.${E.jobPositionId}
       WHERE e.${E.id} = @employeeId`,
      { employeeId: user.employee_id }
    );
    employee = mapEmployee(empResult.recordset[0]);
  }
  return {
    user_id: user.user_id,
    email: user.email,
    first_name: user.first_name,
    last_name: user.last_name,
    is_active: user.is_active,
    employee_id: user.employee_id,
    roles: roles.map((r) => r.name),
    employee,
  };
}
