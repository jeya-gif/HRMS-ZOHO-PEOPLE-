import { query } from '../db/pool.js';
import { newId } from '../db/ids.js';
import { C } from '../db/schema.js';

const E = C.employees;
const email = 'samsun@hrms.com';
const user = (await query(`SELECT user_id FROM core.Users WHERE email = @email`, { email })).recordset[0];
const hireDate = new Date().toISOString().split('T')[0];

try {
  await query(
    `INSERT INTO ${E.table} (${E.id}, ${E.userId}, ${E.code}, ${E.firstName}, ${E.lastName},
      ${E.departmentId}, ${E.locationId}, ${E.jobPositionId}, ${E.managerId}, ${E.doj}, ${E.phone}, ${E.isActive})
     VALUES (@employeeId, @userId, @empCode, @firstName, @lastName, @departmentId, @locationId,
      @jobPositionId, @managerId, @hireDate, @phone, 1)`,
    {
      employeeId: newId(),
      userId: user.user_id,
      empCode: 'EMP-FULL-001',
      firstName: 'Test',
      lastName: 'User',
      departmentId: null,
      locationId: null,
      jobPositionId: null,
      managerId: null,
      hireDate,
      phone: null,
    }
  );
  console.log('FULL INSERT OK');
} catch (e) {
  console.error(JSON.stringify(e.odbcErrors || e.message, null, 2));
}
