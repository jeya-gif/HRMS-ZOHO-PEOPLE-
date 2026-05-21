/**
 * Creates core.Employees rows for users that exist without an employee profile.
 * Run: npm run repair-orphans
 */
import { query } from '../db/pool.js';
import { newId } from '../db/ids.js';
import { C } from '../db/schema.js';

const orphans = await query(
  `SELECT u.user_id, u.email, u.first_name, u.last_name
   FROM core.Users u
   LEFT JOIN core.Employees e ON e.user_id = u.user_id
   WHERE e.employee_id IS NULL AND u.email <> 'admin@hrms.com'`
);

let n = 0;
for (const u of orphans.recordset) {
  const code = `EMP-${String(u.email).split('@')[0].toUpperCase().slice(0, 12)}`;
  await query(
    `INSERT INTO core.Employees (employee_id, user_id, emp_code, first_name, last_name, doj, is_active)
     VALUES (@eid, @uid, @code, @fn, @ln, CAST(GETUTCDATE() AS DATE), 1)`,
    {
      eid: newId(),
      uid: u.user_id,
      code,
      fn: u.first_name,
      ln: u.last_name,
    }
  );
  const role = await query(`SELECT role_id FROM core.Roles WHERE slug = 'employee'`);
  if (role.recordset[0]) {
    const has = await query(
      `SELECT 1 FROM core.UserRoles WHERE user_id = @uid AND role_id = @rid`,
      { uid: u.user_id, rid: role.recordset[0].role_id }
    );
    if (!has.recordset.length) {
      await query(`INSERT INTO core.UserRoles (user_id, role_id) VALUES (@uid, @rid)`, {
        uid: u.user_id,
        rid: role.recordset[0].role_id,
      });
    }
  }
  console.log('Repaired:', u.email, '->', code);
  n++;
}
console.log(n ? `Done. ${n} employee profile(s) created.` : 'No orphan users found.');
