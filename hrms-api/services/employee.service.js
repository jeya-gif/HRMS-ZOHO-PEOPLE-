import bcrypt from 'bcryptjs';
import { query, withTransaction } from '../db/pool.js';
import { C } from '../db/schema.js';
import { newId } from '../db/ids.js';
import { logAudit } from './audit.service.js';
import { mapEmployee, mapEmployees } from '../utils/mapRows.js';

const U = C.users;
const E = C.employees;
const R = C.roles;
const UR = C.userRoles;

export async function getAllEmployees() {
  const result = await query(
    `SELECT e.*, u.${U.email}, u.${U.isActive},
            d.${C.departments.name} AS department_name, l.${C.locations.name} AS location_name,
            jp.${C.jobPositions.title} AS position_title
     FROM ${E.table} e
     INNER JOIN ${U.table} u ON u.${U.id} = e.${E.userId}
     LEFT JOIN ${C.departments.table} d ON d.${C.departments.id} = e.${E.departmentId}
     LEFT JOIN ${C.locations.table} l ON l.${C.locations.id} = e.${E.locationId}
     LEFT JOIN ${C.jobPositions.table} jp ON jp.${C.jobPositions.id} = e.${E.jobPositionId}
     ORDER BY e.created_at DESC`
  );
  return mapEmployees(result.recordset);
}

export async function getEmployeeById(employeeId) {
  const result = await query(
    `SELECT e.*, u.${U.email}, u.${U.isActive},
            d.${C.departments.name} AS department_name, l.${C.locations.name} AS location_name,
            jp.${C.jobPositions.title} AS position_title
     FROM ${E.table} e
     INNER JOIN ${U.table} u ON u.${U.id} = e.${E.userId}
     LEFT JOIN ${C.departments.table} d ON d.${C.departments.id} = e.${E.departmentId}
     LEFT JOIN ${C.locations.table} l ON l.${C.locations.id} = e.${E.locationId}
     LEFT JOIN ${C.jobPositions.table} jp ON jp.${C.jobPositions.id} = e.${E.jobPositionId}
     WHERE e.${E.id} = @employeeId`,
    { employeeId }
  );
  const emp = result.recordset[0];
  if (!emp) throw Object.assign(new Error('Employee not found'), { status: 404 });
  return mapEmployee(emp);
}

async function findUserByEmail(email) {
  return (await query(`SELECT * FROM ${U.table} WHERE ${U.email} = @email`, { email })).recordset[0];
}

async function findEmployeeByUserId(userId) {
  return (await query(`SELECT ${E.id} FROM ${E.table} WHERE ${E.userId} = @userId`, { userId })).recordset[0];
}

async function allocateLeaveBalances(employeeId) {
  const year = new Date().getFullYear();
  const types = (await query(`SELECT ${C.leaveTypes.id}, ${C.leaveTypes.maxDays} FROM ${C.leaveTypes.table}`))
    .recordset;
  for (const t of types) {
    const ex = await query(
      `SELECT ${C.leaveBalances.id} FROM ${C.leaveBalances.table}
       WHERE ${C.leaveBalances.employeeId} = @eid AND ${C.leaveBalances.typeId} = @tid AND ${C.leaveBalances.year} = @year`,
      { eid: employeeId, tid: t.type_id, year }
    );
    if (!ex.recordset.length) {
      await query(
        `INSERT INTO ${C.leaveBalances.table} (${C.leaveBalances.employeeId}, ${C.leaveBalances.typeId}, ${C.leaveBalances.year}, ${C.leaveBalances.allocated}, ${C.leaveBalances.used})
         VALUES (@eid, @tid, @year, @alloc, 0)`,
        { eid: employeeId, tid: t.type_id, year, alloc: t.max_days_per_year || 10 }
      );
    }
  }
}

async function insertEmployeeRecord(q, { employeeId, userId, data }) {
  const hireDate =
    data.hire_date != null && data.hire_date !== ''
      ? new Date(data.hire_date).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0];

  await q(
    `INSERT INTO ${E.table} (${E.id}, ${E.userId}, ${E.code}, ${E.firstName}, ${E.lastName},
      ${E.departmentId}, ${E.locationId}, ${E.jobPositionId}, ${E.managerId}, ${E.doj}, ${E.phone},
      employment_type, address_line1, city, state, country, pincode, ${E.isActive})
     VALUES (@employeeId, @userId, @empCode, @firstName, @lastName, @departmentId, @locationId,
      @jobPositionId, @managerId, CAST(@hireDate AS DATE), @phone, @empType, @addr, @city, @state, @country, @pin, 1)`,
    {
      employeeId,
      userId,
      empCode: data.employee_code,
      firstName: data.first_name,
      lastName: data.last_name,
      departmentId: data.department_id ?? null,
      locationId: data.location_id ?? null,
      jobPositionId: data.job_position_id ?? null,
      managerId: data.manager_id ?? null,
      hireDate,
      phone: data.phone || null,
      empType: data.employment_type || 'FullTime',
      addr: data.address_line1 || null,
      city: data.city || null,
      state: data.state || null,
      country: data.country || null,
      pin: data.pincode || null,
    }
  );
}

export async function createEmployee(data, actorUserId, ip) {
  if (!data.email || !data.employee_code || !data.password || !data.first_name || !data.last_name) {
    throw Object.assign(
      new Error('Missing required fields: email, employee_code, password, first_name, last_name'),
      { status: 400 }
    );
  }

  const existingUser = await findUserByEmail(data.email);

  if (existingUser) {
    const existingEmp = await findEmployeeByUserId(existingUser.user_id);
    if (existingEmp) {
      throw Object.assign(new Error('Email already registered'), { status: 409 });
    }
    // Orphan user (created previously but employee insert failed) — complete profile
    const employeeId = newId();
    await insertEmployeeRecord(query, {
      employeeId,
      userId: existingUser.user_id,
      data,
    });
    const roleResult = await query(
      `SELECT ${R.id} FROM ${R.table} WHERE ${R.name} = @roleName OR ${R.slug} = @slug`,
      { roleName: data.role_name || 'Employee', slug: (data.role_name || 'Employee').toLowerCase() }
    );
    if (roleResult.recordset[0]) {
      const hasRole = await query(
        `SELECT 1 FROM ${UR.table} WHERE ${UR.userId} = @userId AND ${UR.roleId} = @roleId`,
        { userId: existingUser.user_id, roleId: roleResult.recordset[0].role_id }
      );
      if (!hasRole.recordset.length) {
        await query(`INSERT INTO ${UR.table} (${UR.userId}, ${UR.roleId}) VALUES (@userId, @roleId)`, {
          userId: existingUser.user_id,
          roleId: roleResult.recordset[0].role_id,
        });
      }
    }
    await logAudit({
      userId: actorUserId,
      action: 'EMPLOYEE_CREATED',
      entityType: 'core.Employees',
      entityId: employeeId,
      details: { email: data.email, emp_code: data.employee_code, recovered: true },
      ipAddress: ip,
    });
    await allocateLeaveBalances(employeeId);
    return getEmployeeById(employeeId);
  }

  const userId = newId();
  const employeeId = newId();
  const hash = await bcrypt.hash(data.password, 10);
  const roleName = data.role_name || 'Employee';

  await withTransaction(async (q) => {
    await q(
      `INSERT INTO ${U.table} (${U.id}, ${U.email}, ${U.password}, ${U.firstName}, ${U.lastName}, ${U.isActive})
       VALUES (@userId, @email, @passwordHash, @firstName, @lastName, 1)`,
      {
        userId,
        email: data.email,
        passwordHash: hash,
        firstName: data.first_name,
        lastName: data.last_name,
      }
    );

    const roleResult = await q(
      `SELECT ${R.id} AS role_id FROM ${R.table} WHERE ${R.name} = @roleName OR ${R.slug} = @slug`,
      { roleName, slug: roleName.toLowerCase() }
    );
    if (roleResult.recordset[0]) {
      await q(`INSERT INTO ${UR.table} (${UR.userId}, ${UR.roleId}) VALUES (@userId, @roleId)`, {
        userId,
        roleId: roleResult.recordset[0].role_id,
      });
    }

    await insertEmployeeRecord(q, { employeeId, userId, data });
  });

  await allocateLeaveBalances(employeeId);

  await logAudit({
    userId: actorUserId,
    action: 'EMPLOYEE_CREATED',
    entityType: 'core.Employees',
    entityId: employeeId,
    details: { email: data.email, emp_code: data.employee_code },
    ipAddress: ip,
  });

  return getEmployeeById(employeeId);
}

export async function updateEmployee(employeeId, data, actorUserId, ip) {
  await query(
    `UPDATE ${E.table} SET
       ${E.departmentId} = COALESCE(@departmentId, ${E.departmentId}),
       ${E.locationId} = COALESCE(@locationId, ${E.locationId}),
       ${E.jobPositionId} = COALESCE(@jobPositionId, ${E.jobPositionId}),
       ${E.managerId} = COALESCE(@managerId, ${E.managerId}),
       ${E.doj} = COALESCE(CAST(@hireDate AS DATE), ${E.doj}),
       ${E.phone} = COALESCE(@phone, ${E.phone}),
       ${E.isActive} = COALESCE(@isActive, ${E.isActive}),
       updated_at = SYSUTCDATETIME()
     WHERE ${E.id} = @employeeId`,
    {
      employeeId,
      departmentId: data.department_id ?? null,
      locationId: data.location_id ?? null,
      jobPositionId: data.job_position_id ?? null,
      managerId: data.manager_id ?? null,
      hireDate: data.hire_date ?? null,
      phone: data.phone ?? null,
      isActive: data.status === 'Inactive' ? 0 : data.status === 'Active' ? 1 : null,
    }
  );

  if (data.first_name || data.last_name) {
    const emp = await getEmployeeById(employeeId);
    await query(
      `UPDATE ${E.table} SET ${E.firstName} = COALESCE(@firstName, ${E.firstName}),
        ${E.lastName} = COALESCE(@lastName, ${E.lastName}) WHERE ${E.id} = @employeeId`,
      { employeeId, firstName: data.first_name ?? null, lastName: data.last_name ?? null }
    );
    await query(
      `UPDATE ${U.table} SET ${U.firstName} = COALESCE(@firstName, ${U.firstName}),
        ${U.lastName} = COALESCE(@lastName, ${U.lastName}) WHERE ${U.id} = @userId`,
      { userId: emp.user_id, firstName: data.first_name ?? null, lastName: data.last_name ?? null }
    );
  }

  await logAudit({
    userId: actorUserId,
    action: 'EMPLOYEE_UPDATED',
    entityType: 'core.Employees',
    entityId: employeeId,
    details: data,
    ipAddress: ip,
  });

  return getEmployeeById(employeeId);
}

export async function getTeamByManager(managerId) {
  const result = await query(
    `SELECT e.*, u.${U.email}, d.${C.departments.name} AS department_name, jp.${C.jobPositions.title} AS position_title
     FROM ${E.table} e
     INNER JOIN ${U.table} u ON u.${U.id} = e.${E.userId}
     LEFT JOIN ${C.departments.table} d ON d.${C.departments.id} = e.${E.departmentId}
     LEFT JOIN ${C.jobPositions.table} jp ON jp.${C.jobPositions.id} = e.${E.jobPositionId}
     WHERE e.${E.managerId} = @managerId AND e.${E.isActive} = 1`,
    { managerId }
  );
  return mapEmployees(result.recordset);
}

export async function getDashboardStats() {
  const [employees, departments, pendingLeave, attendanceToday, pendingTimesheets, auditLogs] =
    await Promise.all([
      query(`SELECT COUNT(*) AS count FROM ${E.table} WHERE ${E.isActive} = 1`),
      query(`SELECT COUNT(*) AS count FROM ${C.departments.table}`),
      query(`SELECT COUNT(*) AS count FROM ${C.leaveRequests.table} WHERE ${C.leaveRequests.status} = 'Pending'`),
      query(
        `SELECT COUNT(*) AS present FROM ${C.attendance.table}
         WHERE ${C.attendance.date} = CAST(GETUTCDATE() AS DATE) AND ${C.attendance.checkIn} IS NOT NULL`
      ),
      query(`SELECT COUNT(*) AS count FROM ${C.timesheets.table} WHERE ${C.timesheets.status} = 'Submitted'`),
      query(
        `SELECT TOP 10 al.*, u.${U.firstName}, u.${U.lastName} FROM ${C.audit.table} al
         LEFT JOIN ${U.table} u ON u.${U.id} = al.${C.audit.userId} ORDER BY al.created_at DESC`
      ),
    ]);

  return {
    totalEmployees: employees.recordset[0].count,
    totalDepartments: departments.recordset[0].count,
    pendingLeaveRequests: pendingLeave.recordset[0].count,
    attendanceToday: attendanceToday.recordset[0].present,
    pendingTimesheets: pendingTimesheets.recordset[0].count,
    recentAuditLogs: auditLogs.recordset,
  };
}
