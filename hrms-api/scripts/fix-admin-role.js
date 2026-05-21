import { query } from '../db/pool.js';
import { C } from '../db/schema.js';

const email = 'admin@hrms.com';

async function fix() {
  const user = await query(`SELECT ${C.users.id} FROM ${C.users.table} WHERE ${C.users.email} = @email`, {
    email,
  });
  if (!user.recordset[0]) {
    console.log('User not found. Run: npm run seed');
    process.exit(1);
  }
  const userId = user.recordset[0].user_id;
  const role = await query(`SELECT ${C.roles.id} FROM ${C.roles.table} WHERE ${C.roles.name} = @roleName`, {
    roleName: 'Admin'
  });
  if (!role.recordset[0]) {
    console.log('Admin role not found in database');
    process.exit(1);
  }
  const roleId = role.recordset[0].role_id;

  const exists = await query(
    `SELECT 1 FROM ${C.userRoles.table} WHERE ${C.userRoles.userId} = @userId AND ${C.userRoles.roleId} = @roleId`,
    { userId, roleId }
  );
  if (!exists.recordset.length) {
    await query(
      `INSERT INTO ${C.userRoles.table} (${C.userRoles.userId}, ${C.userRoles.roleId}) VALUES (@userId, @roleId)`,
      { userId, roleId }
    );
    console.log('Assigned Admin role to', email);
  } else {
    console.log('Admin role already assigned');
  }
  process.exit(0);
}

fix().catch((e) => {
  console.error(e);
  process.exit(1);
});
