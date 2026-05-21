import { query } from '../db/pool.js';
import { C } from '../db/schema.js';
import { newId } from '../db/ids.js';
import { logAudit } from './audit.service.js';

const LT = C.leaveTypes;
const LB = C.leaveBalances;
const LR = C.leaveRequests;
const E = C.employees;
const U = C.users;

function daysBetween(start, end) {
  const s = new Date(start);
  const e = new Date(end);
  return Math.floor((e - s) / (1000 * 60 * 60 * 24)) + 1;
}

export async function getLeaveTypes() {
  return (await query(`SELECT * FROM ${LT.table} ORDER BY ${LT.name}`)).recordset;
}

export async function createLeaveType(data) {
  const r = await query(
    `INSERT INTO ${LT.table} (${LT.name}, slug, ${LT.maxDays}, is_paid)
     OUTPUT INSERTED.* VALUES (@name, @slug, @maxDays, @paid)`,
    {
      name: data.type_name,
      slug: (data.slug || data.type_name).toLowerCase().replace(/\s+/g, '-'),
      maxDays: data.max_days_per_year ?? 0,
      paid: data.is_paid ? 1 : 0,
    }
  );
  return r.recordset[0];
}

export async function updateLeaveType(id, data) {
  await query(
    `UPDATE ${LT.table} SET ${LT.name} = COALESCE(@name, ${LT.name}),
      ${LT.maxDays} = COALESCE(@maxDays, ${LT.maxDays}) WHERE ${LT.id} = @id`,
    { id, name: data.type_name ?? null, maxDays: data.max_days_per_year ?? null }
  );
  return (await query(`SELECT * FROM ${LT.table} WHERE ${LT.id} = @id`, { id })).recordset[0];
}

export async function deleteLeaveType(id) {
  await query(`DELETE FROM ${LT.table} WHERE ${LT.id} = @id`, { id });
}

export async function allocateBalance(data) {
  const existing = await query(
    `SELECT ${LB.id} FROM ${LB.table}
     WHERE ${LB.employeeId} = @empId AND ${LB.typeId} = @typeId AND ${LB.year} = @year`,
    { empId: data.employee_id, typeId: data.leave_type_id, year: data.year }
  );
  if (existing.recordset.length) {
    await query(`UPDATE ${LB.table} SET ${LB.allocated} = @days WHERE ${LB.id} = @id`, {
      days: data.allocated_days,
      id: existing.recordset[0].balance_id,
    });
  } else {
    await query(
      `INSERT INTO ${LB.table} (${LB.employeeId}, ${LB.typeId}, ${LB.year}, ${LB.allocated}, ${LB.used})
       VALUES (@empId, @typeId, @year, @days, 0)`,
      { empId: data.employee_id, typeId: data.leave_type_id, year: data.year, days: data.allocated_days }
    );
  }
  return getBalance(data.employee_id, data.year);
}

export async function getBalance(employeeId, year) {
  return (
    await query(
      `SELECT lb.*, lt.${LT.name} AS type_name,
        (lb.${LB.allocated} - lb.${LB.used}) AS remaining_days
       FROM ${LB.table} lb
       JOIN ${LT.table} lt ON lt.${LT.id} = lb.${LB.typeId}
       WHERE lb.${LB.employeeId} = @empId AND lb.${LB.year} = @year`,
      { empId: employeeId, year }
    )
  ).recordset;
}

export async function createLeaveRequest(employeeId, data) {
  const startDate = data.start_date ? new Date(data.start_date) : null;
  const endDate = data.end_date ? new Date(data.end_date) : null;
  if (!startDate || Number.isNaN(startDate.getTime()) || !endDate || Number.isNaN(endDate.getTime())) {
    throw Object.assign(new Error('Invalid start date or end date'), { status: 400 });
  }
  const start = startDate.toISOString().split('T')[0];
  const end = endDate.toISOString().split('T')[0];
  const totalDays = daysBetween(start, end);
  if (!Number.isFinite(totalDays) || totalDays < 1) {
    throw Object.assign(new Error('End date must be the same as or after start date'), { status: 400 });
  }
  const requestId = newId();
  await query(
    `INSERT INTO ${LR.table} (${LR.id}, ${LR.employeeId}, ${LR.typeId}, ${LR.startDate}, ${LR.endDate},
      ${LR.days}, ${LR.reason}, ${LR.status})
     VALUES (@id, @empId, @typeId, @start, @end, @days, @reason, 'Pending')`,
    {
      id: requestId,
      empId: employeeId,
      typeId: data.leave_type_id,
      start,
      end,
      days: totalDays,
      reason: data.reason ?? null,
    }
  );
  return getLeaveRequestById(requestId);
}

export async function getMyLeaveRequests(employeeId) {
  return (
    await query(
      `SELECT lr.*, lt.${LT.name} AS type_name FROM ${LR.table} lr
       JOIN ${LT.table} lt ON lt.${LT.id} = lr.${LR.typeId}
       WHERE lr.${LR.employeeId} = @empId ORDER BY lr.created_at DESC`,
      { empId: employeeId }
    )
  ).recordset;
}

export async function getTeamLeaveRequests(managerEmployeeId) {
  return (
    await query(
      `SELECT lr.*, lt.${LT.name} AS type_name, e.${E.firstName} AS first_name, e.${E.lastName} AS last_name, e.${E.code} AS employee_code
       FROM ${LR.table} lr
       JOIN ${E.table} e ON e.${E.id} = lr.${LR.employeeId}
       JOIN ${LT.table} lt ON lt.${LT.id} = lr.${LR.typeId}
       WHERE e.${E.managerId} = @managerId AND lr.${LR.status} = 'Pending'
       ORDER BY lr.created_at DESC`,
      { managerId: managerEmployeeId }
    )
  ).recordset;
}

export async function getAllLeaveRequests(filters = {}) {
  let sqlText = `SELECT lr.*, lt.${LT.name} AS type_name, e.${E.firstName} AS first_name, e.${E.lastName} AS last_name, e.${E.code} AS employee_code
     FROM ${LR.table} lr
     JOIN ${E.table} e ON e.${E.id} = lr.${LR.employeeId}
     JOIN ${LT.table} lt ON lt.${LT.id} = lr.${LR.typeId} WHERE 1=1`;
  const params = {};
  if (filters.status) {
    sqlText += ` AND lr.${LR.status} = @status`;
    params.status = filters.status;
  }
  sqlText += ` ORDER BY lr.created_at DESC`;
  return (await query(sqlText, params)).recordset;
}

export async function approveLeave(id, approverEmployeeId, actorUserId, ip) {
  const req = await getLeaveRequestById(id);
  if (req.status !== 'Pending') throw Object.assign(new Error('Request not pending'), { status: 400 });

  await query(
    `UPDATE ${LR.table} SET ${LR.status} = 'Approved', ${LR.approverId} = @approver, approved_at = SYSUTCDATETIME()
     WHERE ${LR.id} = @id`,
    { id, approver: approverEmployeeId }
  );

  await query(
    `UPDATE ${LB.table} SET ${LB.used} = ${LB.used} + @days
     WHERE ${LB.employeeId} = @empId AND ${LB.typeId} = @typeId AND ${LB.year} = YEAR(@start)`,
    { days: req.duration_days, empId: req.employee_id, typeId: req.type_id, start: req.start_date }
  );

  await logAudit({ userId: actorUserId, action: 'LEAVE_APPROVED', entityType: 'hr.LeaveRequests', entityId: id, ipAddress: ip });
  return getLeaveRequestById(id);
}

export async function rejectLeave(id, reason, actorUserId, ip) {
  await query(
    `UPDATE ${LR.table} SET ${LR.status} = 'Rejected', comments = @reason, rejected_at = SYSUTCDATETIME()
     WHERE ${LR.id} = @id`,
    { id, reason: reason ?? 'Rejected' }
  );
  await logAudit({ userId: actorUserId, action: 'LEAVE_REJECTED', entityType: 'hr.LeaveRequests', entityId: id, details: { reason }, ipAddress: ip });
  return getLeaveRequestById(id);
}

async function getLeaveRequestById(id) {
  const r = await query(`SELECT * FROM ${LR.table} WHERE ${LR.id} = @id`, { id });
  if (!r.recordset[0]) throw Object.assign(new Error('Leave request not found'), { status: 404 });
  return r.recordset[0];
}
