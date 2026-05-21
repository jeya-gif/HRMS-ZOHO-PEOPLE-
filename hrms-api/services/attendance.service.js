import { query } from '../db/pool.js';
import { C } from '../db/schema.js';
import { newId } from '../db/ids.js';

const A = C.attendance;
const E = C.employees;

export async function checkIn(employeeId) {
  const today = new Date().toISOString().split('T')[0];
  const existing = await query(
    `SELECT * FROM ${A.table} WHERE ${A.employeeId} = @empId AND ${A.date} = @date`,
    { empId: employeeId, date: today }
  );
  if (existing.recordset[0]?.check_in) {
    throw Object.assign(new Error('Already checked in today'), { status: 400 });
  }
  if (existing.recordset[0]) {
    await query(
      `UPDATE ${A.table} SET ${A.checkIn} = SYSUTCDATETIME(), ${A.status} = 'Present' WHERE ${A.id} = @id`,
      { id: existing.recordset[0].attendance_id }
    );
    return (await query(`SELECT *, ${A.date} AS attendance_date FROM ${A.table} WHERE ${A.id} = @id`, {
      id: existing.recordset[0].attendance_id,
    })).recordset[0];
  }
  const id = newId();
  await query(
    `INSERT INTO ${A.table} (${A.id}, ${A.employeeId}, ${A.date}, ${A.checkIn}, ${A.status})
     VALUES (@id, @empId, @date, SYSUTCDATETIME(), 'Present')`,
    { id, empId: employeeId, date: today }
  );
  return (await query(`SELECT *, ${A.date} AS attendance_date FROM ${A.table} WHERE ${A.id} = @id`, { id }))
    .recordset[0];
}

export async function checkOut(employeeId) {
  const today = new Date().toISOString().split('T')[0];
  const existing = await query(
    `SELECT * FROM ${A.table} WHERE ${A.employeeId} = @empId AND ${A.date} = @date`,
    { empId: employeeId, date: today }
  );
  const record = existing.recordset[0];
  if (!record?.check_in) throw Object.assign(new Error('Check in first'), { status: 400 });
  if (record.check_out) throw Object.assign(new Error('Already checked out'), { status: 400 });

  await query(`UPDATE ${A.table} SET ${A.checkOut} = SYSUTCDATETIME() WHERE ${A.id} = @id`, {
    id: record.attendance_id,
  });
  return (await query(`SELECT *, ${A.date} AS attendance_date FROM ${A.table} WHERE ${A.id} = @id`, {
    id: record.attendance_id,
  })).recordset[0];
}

export async function getMyAttendance(employeeId, from, to) {
  let sqlText = `SELECT *, ${A.date} AS attendance_date FROM ${A.table} WHERE ${A.employeeId} = @empId`;
  const params = { empId: employeeId };
  if (from) {
    sqlText += ` AND ${A.date} >= @from`;
    params.from = from;
  }
  if (to) {
    sqlText += ` AND ${A.date} <= @to`;
    params.to = to;
  }
  sqlText += ` ORDER BY ${A.date} DESC`;
  return (await query(sqlText, params)).recordset;
}

export async function getTeamAttendance(managerEmployeeId, from, to) {
  let sqlText = `SELECT ar.*, ar.${A.date} AS attendance_date, e.${E.firstName} AS first_name, e.${E.lastName} AS last_name, e.${E.code} AS employee_code
     FROM ${A.table} ar
     JOIN ${E.table} e ON e.${E.id} = ar.${A.employeeId}
     WHERE e.${E.managerId} = @managerId`;
  const params = { managerId: managerEmployeeId };
  if (from) {
    sqlText += ` AND ar.${A.date} >= @from`;
    params.from = from;
  }
  if (to) {
    sqlText += ` AND ar.${A.date} <= @to`;
    params.to = to;
  }
  sqlText += ` ORDER BY ar.${A.date} DESC`;
  return (await query(sqlText, params)).recordset;
}

export async function getAllAttendance(filters = {}) {
  let sqlText = `SELECT ar.*, ar.${A.date} AS attendance_date, e.${E.firstName} AS first_name, e.${E.lastName} AS last_name, e.${E.code} AS employee_code
     FROM ${A.table} ar
     JOIN ${E.table} e ON e.${E.id} = ar.${A.employeeId} WHERE 1=1`;
  const params = {};
  if (filters.employee_id) {
    sqlText += ` AND ar.${A.employeeId} = @empId`;
    params.empId = filters.employee_id;
  }
  if (filters.from) {
    sqlText += ` AND ar.${A.date} >= @from`;
    params.from = filters.from;
  }
  if (filters.to) {
    sqlText += ` AND ar.${A.date} <= @to`;
    params.to = filters.to;
  }
  if (filters.status) {
    sqlText += ` AND ar.${A.status} = @status`;
    params.status = filters.status;
  }
  sqlText += ` ORDER BY ar.${A.date} DESC`;
  return (await query(sqlText, params)).recordset;
}
