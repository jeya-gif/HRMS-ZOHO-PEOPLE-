import bcrypt from 'bcryptjs';
import { query } from '../db/pool.js';
import { newId } from '../db/ids.js';
import { C } from '../db/schema.js';

const email = 'admin@hrms.com';
const password = 'Admin@123';

async function seed() {
  const existing = await query(`SELECT ${C.users.id} FROM ${C.users.table} WHERE ${C.users.email} = @email`, {
    email,
  });
  if (existing.recordset.length) {
    const userId = existing.recordset[0].user_id;
    const role = await query(`SELECT ${C.roles.id} FROM ${C.roles.table} WHERE ${C.roles.name} = @roleName`, {
      roleName: 'Admin'
    });
    if (!role.recordset[0]) {
      console.log('Admin role not found. Check database roles table.');
      process.exit(1);
    }
    const hasRole = await query(
      `SELECT 1 FROM ${C.userRoles.table} WHERE ${C.userRoles.userId} = @userId AND ${C.userRoles.roleId} = @roleId`,
      { userId, roleId: role.recordset[0].role_id }
    );
    if (!hasRole.recordset.length) {
      await query(
        `INSERT INTO ${C.userRoles.table} (${C.userRoles.userId}, ${C.userRoles.roleId}) VALUES (@userId, @roleId)`,
        { userId, roleId: role.recordset[0].role_id }
      );
      console.log('Assigned Admin role to existing user:', email);
    } else {
      console.log('Admin already exists:', email, '/', password);
    }
    process.exit(0);
  }

  const userId = newId();
  const hash = await bcrypt.hash(password, 10);
  await query(
    `INSERT INTO ${C.users.table} (${C.users.id}, ${C.users.email}, ${C.users.password}, ${C.users.firstName}, ${C.users.lastName})
     VALUES (@userId, @email, @hash, 'System', 'Admin')`,
    { userId, email, hash }
  );

  const role = await query(`SELECT ${C.roles.id} FROM ${C.roles.table} WHERE ${C.roles.name} = @roleName`, {
    roleName: 'Admin'
  });
  if (!role.recordset[0]) {
    console.log('Admin role not found. Please ensure roles are seeded in database.');
    process.exit(1);
  }
  await query(`INSERT INTO ${C.userRoles.table} (${C.userRoles.userId}, ${C.userRoles.roleId}) VALUES (@userId, @roleId)`, {
    userId,
    roleId: role.recordset[0].role_id,
  });

  console.log(`Admin created: ${email} / ${password}`);
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
