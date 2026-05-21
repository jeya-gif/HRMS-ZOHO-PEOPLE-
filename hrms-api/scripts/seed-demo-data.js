/**
 * Seeds leave types, HR/Manager demo accounts, org data, and leave balances.
 * Run: npm run seed:demo
 */
import bcrypt from 'bcryptjs';
import { query } from '../db/pool.js';
import { newId } from '../db/ids.js';
import { C } from '../db/schema.js';

const DEMO_USERS = [
  { email: 'hr@hrms.com', password: 'HR@123', first: 'Helen', last: 'Reed', role: 'HR', code: 'EMP-HR-001' },
  { email: 'manager@hrms.com', password: 'Manager@123', first: 'Mark', last: 'Thompson', role: 'Manager', code: 'EMP-MGR-001' },
];

const LEAVE_TYPES = [
  { name: 'Annual Leave', slug: 'annual', max: 20, paid: 1 },
  { name: 'Sick Leave', slug: 'sick', max: 10, paid: 1 },
  { name: 'Casual Leave', slug: 'casual', max: 5, paid: 1 },
  { name: 'Unpaid Leave', slug: 'unpaid', max: 15, paid: 0 },
  { name: 'Maternity Leave', slug: 'maternity', max: 90, paid: 1 },
  { name: 'Work From Home', slug: 'wfh', max: 12, paid: 1 },
];

async function ensureLeaveTypes() {
  for (const lt of LEAVE_TYPES) {
    const ex = await query(`SELECT type_id FROM hr.LeaveTypes WHERE slug = @slug`, { slug: lt.slug });
    if (!ex.recordset.length) {
      await query(
        `INSERT INTO hr.LeaveTypes (name, slug, max_days_per_year, is_paid, carry_forward_allowed, max_carry_forward)
         VALUES (@name, @slug, @max, @paid, 1, 5)`,
        { name: lt.name, slug: lt.slug, max: lt.max, paid: lt.paid }
      );
      console.log('  + Leave type:', lt.name);
    }
  }
}

async function ensureOrg() {
  let dept = (await query(`SELECT TOP 1 department_id FROM ops.Departments`)).recordset[0];
  if (!dept) {
    const r = await query(
      `INSERT INTO ops.Departments (name, code) OUTPUT INSERTED.department_id VALUES ('Engineering', 'ENG')`
    );
    dept = { department_id: r.recordset[0].department_id };
    console.log('  + Department: Engineering');
  }
  let loc = (await query(`SELECT TOP 1 location_id FROM ops.Locations`)).recordset[0];
  if (!loc) {
    const r = await query(
      `INSERT INTO ops.Locations (name, city, country, is_default) OUTPUT INSERTED.location_id
       VALUES ('Head Office', 'Mumbai', 'India', 1)`
    );
    loc = { location_id: r.recordset[0].location_id };
    console.log('  + Location: Head Office');
  }
  let jp = (await query(`SELECT TOP 1 job_position_id FROM ops.JobPositions`)).recordset[0];
  if (!jp) {
    const r = await query(
      `INSERT INTO ops.JobPositions (title, department_id) OUTPUT INSERTED.job_position_id
       VALUES ('Software Engineer', @deptId)`,
      { deptId: dept.department_id }
    );
    jp = { job_position_id: r.recordset[0].job_position_id };
    console.log('  + Job position: Software Engineer');
  }
  return { dept, loc, jp };
}

async function upsertDemoUser({ email, password, first, last, role, code }, org, managerEmployeeId = null) {
  const roleRow = (
    await query(`SELECT role_id FROM core.Roles WHERE name = @role OR slug = @slug`, {
      role: role,
      slug: role.toLowerCase(),
    })
  ).recordset[0];
  if (!roleRow) throw new Error(`Role ${role} not found`);

  let user = (await query(`SELECT user_id FROM core.Users WHERE email = @email`, { email })).recordset[0];
  const hash = await bcrypt.hash(password, 10);

  if (!user) {
    const userId = newId();
    await query(
      `INSERT INTO core.Users (user_id, email, password_hash, first_name, last_name, is_active)
       VALUES (@userId, @email, @hash, @first, @last, 1)`,
      { userId, email, hash, first, last }
    );
    user = { user_id: userId };
    console.log('  + User:', email);
  } else {
    await query(
      `UPDATE core.Users SET password_hash = @hash, first_name = @first, last_name = @last WHERE user_id = @userId`,
      { hash, first, last, userId: user.user_id }
    );
    console.log('  ~ User updated:', email);
  }

  const hasRole = await query(
    `SELECT 1 FROM core.UserRoles WHERE user_id = @uid AND role_id = @rid`,
    { uid: user.user_id, rid: roleRow.role_id }
  );
  if (!hasRole.recordset.length) {
    await query(`INSERT INTO core.UserRoles (user_id, role_id) VALUES (@uid, @rid)`, {
      uid: user.user_id,
      rid: roleRow.role_id,
    });
  }

  let emp = (await query(`SELECT employee_id FROM core.Employees WHERE user_id = @uid`, { uid: user.user_id }))
    .recordset[0];

  if (!emp) {
    const employeeId = newId();
    await query(
      `INSERT INTO core.Employees (employee_id, user_id, emp_code, first_name, last_name,
        department_id, location_id, job_position_id, manager_id, doj, employment_type, is_active)
       VALUES (@eid, @uid, @code, @first, @last, @dept, @loc, @jp, @mgr, CAST(GETUTCDATE() AS DATE), 'FullTime', 1)`,
      {
        eid: employeeId,
        uid: user.user_id,
        code,
        first,
        last,
        dept: org.dept.department_id,
        loc: org.loc.location_id,
        jp: org.jp.job_position_id,
        mgr: managerEmployeeId,
      }
    );
    emp = { employee_id: employeeId };
    console.log('  + Employee profile:', code);
  }

  return { user_id: user.user_id, employee_id: emp.employee_id, email, password, role };
}

async function allocateBalancesForAllEmployees() {
  const year = new Date().getFullYear();
  const types = (await query(`SELECT type_id, max_days_per_year FROM hr.LeaveTypes`)).recordset;
  const employees = (await query(`SELECT employee_id FROM core.Employees WHERE is_active = 1`)).recordset;

  for (const e of employees) {
    for (const t of types) {
      const ex = await query(
        `SELECT balance_id FROM hr.LeaveBalances WHERE employee_id = @eid AND type_id = @tid AND year = @year`,
        { eid: e.employee_id, tid: t.type_id, year }
      );
      if (!ex.recordset.length) {
        await query(
          `INSERT INTO hr.LeaveBalances (employee_id, type_id, year, allocated, used, carried_forward)
           VALUES (@eid, @tid, @year, @alloc, 0, 0)`,
          { eid: e.employee_id, tid: t.type_id, year, alloc: t.max_days_per_year || 10 }
        );
      }
    }
  }
  console.log(`  + Leave balances allocated (${employees.length} employees, year ${year})`);
}

async function assignEmployeesToManager(managerEmployeeId) {
  await query(
    `UPDATE core.Employees SET manager_id = @mgr
     WHERE manager_id IS NULL AND employee_id <> @mgr AND is_active = 1`,
    { mgr: managerEmployeeId }
  );
}

async function main() {
  console.log('\n=== HRMS Demo Data Seed ===\n');

  console.log('1. Leave types');
  await ensureLeaveTypes();

  console.log('\n2. Organization (dept / location / position)');
  const org = await ensureOrg();

  console.log('\n3. Demo accounts');
  const manager = await upsertDemoUser(DEMO_USERS[1], org);
  const hr = await upsertDemoUser(DEMO_USERS[0], org);

  console.log('\n4. Team hierarchy (employees → manager)');
  await assignEmployeesToManager(manager.employee_id);

  console.log('\n5. Leave balances');
  await allocateBalancesForAllEmployees();

  console.log('\n=== Login credentials ===');
  console.log('| Role    | Email              | Password     |');
  console.log('|---------|--------------------|--------------|');
  console.log('| Admin   | admin@hrms.com     | Admin@123    |');
  console.log('| HR      | hr@hrms.com        | HR@123       |');
  console.log('| Manager | manager@hrms.com   | Manager@123  |');
  console.log('| Employee| (your created)     | (as set)     |');
  console.log('\nLeave approvals: Admin/HR → sidebar "Leave Mgmt" (/hr/leave)');
  console.log('Manager approvals: sidebar "Approvals" (/manager/approvals)\n');

  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
