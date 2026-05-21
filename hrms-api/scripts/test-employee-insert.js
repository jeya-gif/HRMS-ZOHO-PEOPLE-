import { query } from '../db/pool.js';
import { newId } from '../db/ids.js';

const email = 'samsun@hrms.com';
const user = (await query(`SELECT user_id FROM core.Users WHERE email = @email`, { email })).recordset[0];
if (!user) {
  console.log('No user');
  process.exit(1);
}
try {
  await query(
    `INSERT INTO core.Employees (employee_id, user_id, emp_code, first_name, last_name, is_active)
     VALUES (@eid, @uid, @code, 'Test', 'User', 1)`,
    { eid: newId(), uid: user.user_id, code: 'EMP-TEST-001' }
  );
  console.log('OK');
} catch (e) {
  console.error(JSON.stringify(e.odbcErrors || e.message, null, 2));
}
