import { query } from '../db/pool.js';
import { C } from '../db/schema.js';
import { logAudit } from './audit.service.js';

const U = C.users;
const R = C.roles;
const UR = C.userRoles;

export async function getAllUsers() {
  const result = await query(
    `SELECT u.${U.id}, u.${U.email}, u.${U.firstName}, u.${U.lastName}, u.${U.isActive}, u.created_at,
            STRING_AGG(r.${R.name}, ', ') AS roles
     FROM ${U.table} u
     LEFT JOIN ${UR.table} ur ON ur.${UR.userId} = u.${U.id}
     LEFT JOIN ${R.table} r ON r.${R.id} = ur.${UR.roleId}
     GROUP BY u.${U.id}, u.${U.email}, u.${U.firstName}, u.${U.lastName}, u.${U.isActive}, u.created_at
     ORDER BY u.created_at DESC`
  );
  return result.recordset;
}

export async function getUserById(userId) {
  const result = await query(
    `SELECT u.*, STRING_AGG(r.${R.name}, ', ') AS roles
     FROM ${U.table} u
     LEFT JOIN ${UR.table} ur ON ur.${UR.userId} = u.${U.id}
     LEFT JOIN ${R.table} r ON r.${R.id} = ur.${UR.roleId}
     WHERE u.${U.id} = @userId
     GROUP BY u.${U.id}, u.${U.email}, u.password_hash, u.${U.firstName}, u.${U.lastName}, u.${U.isActive}, u.created_at, u.updated_at`,
    { userId }
  );
  const user = result.recordset[0];
  if (!user) throw Object.assign(new Error('User not found'), { status: 404 });
  delete user.password_hash;
  return user;
}

export async function updateUser(userId, data) {
  await query(
    `UPDATE ${U.table} SET
       ${U.firstName} = COALESCE(@firstName, ${U.firstName}),
       ${U.lastName} = COALESCE(@lastName, ${U.lastName}),
       updated_at = SYSUTCDATETIME()
     WHERE ${U.id} = @userId`,
    { userId, firstName: data.first_name ?? null, lastName: data.last_name ?? null }
  );
  return getUserById(userId);
}

export async function setUserStatus(userId, isActive) {
  await query(
    `UPDATE ${U.table} SET ${U.isActive} = @isActive, updated_at = SYSUTCDATETIME() WHERE ${U.id} = @userId`,
    { userId, isActive: isActive ? 1 : 0 }
  );
  return getUserById(userId);
}

export async function assignRole(userId, roleName, actorUserId, ip) {
  const roleResult = await query(
    `SELECT ${R.id} FROM ${R.table} WHERE ${R.name} = @roleName OR ${R.slug} = @slug`,
    { roleName, slug: roleName.toLowerCase() }
  );
  const role = roleResult.recordset[0];
  if (!role) throw Object.assign(new Error('Role not found'), { status: 404 });

  const existing = await query(
    `SELECT 1 FROM ${UR.table} WHERE ${UR.userId} = @userId AND ${UR.roleId} = @roleId`,
    { userId, roleId: role.role_id }
  );
  if (!existing.recordset.length) {
    await query(`INSERT INTO ${UR.table} (${UR.userId}, ${UR.roleId}) VALUES (@userId, @roleId)`, {
      userId,
      roleId: role.role_id,
    });
  }
  await logAudit({
    userId: actorUserId,
    action: 'ROLE_ASSIGNED',
    entityType: 'core.UserRoles',
    entityId: userId,
    details: { role: roleName },
    ipAddress: ip,
  });
  return getUserById(userId);
}
