import { query } from '../db/pool.js';
import { C } from '../db/schema.js';
import { newId } from '../db/ids.js';
import { logAudit } from './audit.service.js';

const T = C.timesheets;
const TE = C.timesheetEntries;
const E = C.employees;

export async function createTimesheet(employeeId, data) {
  const timesheetId = newId();
  await query(
    `INSERT INTO ${T.table} (${T.id}, ${T.employeeId}, ${T.weekStart}, ${T.weekEnd}, ${T.status})
     VALUES (@id, @empId, @start, @end, 'Draft')`,
    { id: timesheetId, empId: employeeId, start: data.week_start, end: data.week_end }
  );
  return getTimesheet(timesheetId);
}

export async function addEntry(timesheetId, employeeId, data) {
  const ts = await getTimesheet(timesheetId);
  if (ts.employee_id !== employeeId) throw Object.assign(new Error('Forbidden'), { status: 403 });
  if (ts.status !== 'Draft') throw Object.assign(new Error('Timesheet not editable'), { status: 400 });

  const entryId = newId();
  await query(
    `INSERT INTO ${TE.table} (${TE.id}, ${TE.timesheetId}, ${TE.date}, ${TE.hours}, ${TE.project}, ${TE.description})
     VALUES (@entryId, @tsId, @date, @hours, @project, @desc)`,
    {
      entryId,
      tsId: timesheetId,
      date: data.entry_date,
      hours: data.hours_worked,
      project: data.project_name ?? null,
      desc: data.description ?? null,
    }
  );

  return getTimesheetWithEntries(timesheetId);
}

async function getTimesheet(id) {
  const r = await query(`SELECT * FROM ${T.table} WHERE ${T.id} = @id`, { id });
  if (!r.recordset[0]) throw Object.assign(new Error('Timesheet not found'), { status: 404 });
  const row = r.recordset[0];
  const entries = await query(
    `SELECT *, ${TE.hours} AS hours_worked, ${TE.date} AS entry_date FROM ${TE.table} WHERE ${TE.timesheetId} = @id`,
    { id }
  );
  row.total_hours = entries.recordset.reduce((s, e) => s + Number(e.hours || 0), 0);
  return row;
}

export async function getTimesheetWithEntries(id) {
  const ts = await getTimesheet(id);
  const entries = (
    await query(
      `SELECT *, ${TE.hours} AS hours_worked, ${TE.date} AS entry_date FROM ${TE.table}
       WHERE ${TE.timesheetId} = @id ORDER BY ${TE.date}`,
      { id }
    )
  ).recordset;
  return { ...ts, entries };
}

export async function getMyTimesheets(employeeId) {
  const sheets = (
    await query(`SELECT * FROM ${T.table} WHERE ${T.employeeId} = @empId ORDER BY ${T.weekStart} DESC`, {
      empId: employeeId,
    })
  ).recordset;
  for (const s of sheets) {
    const ent = await query(
      `SELECT SUM(${TE.hours}) AS total FROM ${TE.table} WHERE ${TE.timesheetId} = @id`,
      { id: s.timesheet_id }
    );
    s.total_hours = ent.recordset[0]?.total || 0;
  }
  return sheets;
}

export async function getTeamTimesheets(managerEmployeeId) {
  return (
    await query(
      `SELECT t.*, e.${E.firstName} AS first_name, e.${E.lastName} AS last_name, e.${E.code} AS employee_code
       FROM ${T.table} t
       JOIN ${E.table} e ON e.${E.id} = t.${T.employeeId}
       WHERE e.${E.managerId} = @managerId AND t.${T.status} = 'Submitted'
       ORDER BY t.submitted_at DESC`,
      { managerId: managerEmployeeId }
    )
  ).recordset;
}

export async function submitTimesheet(id, employeeId) {
  const ts = await getTimesheet(id);
  if (ts.employee_id !== employeeId) throw Object.assign(new Error('Forbidden'), { status: 403 });
  await query(
    `UPDATE ${T.table} SET ${T.status} = 'Submitted', submitted_at = SYSUTCDATETIME() WHERE ${T.id} = @id`,
    { id }
  );
  return getTimesheet(id);
}

export async function approveTimesheet(id, approverEmployeeId, actorUserId, ip) {
  await query(
    `UPDATE ${T.table} SET ${T.status} = 'Approved', ${T.approverId} = @approver, approved_at = SYSUTCDATETIME()
     WHERE ${T.id} = @id`,
    { id, approver: approverEmployeeId }
  );
  await logAudit({ userId: actorUserId, action: 'TIMESHEET_APPROVED', entityType: 'hr.Timesheets', entityId: id, ipAddress: ip });
  return getTimesheet(id);
}

export async function rejectTimesheet(id, reason, actorUserId, ip) {
  await query(
    `UPDATE ${T.table} SET ${T.status} = 'Rejected', comments = @reason WHERE ${T.id} = @id`,
    { id, reason: reason ?? 'Rejected' }
  );
  await logAudit({ userId: actorUserId, action: 'TIMESHEET_REJECTED', entityType: 'hr.Timesheets', entityId: id, details: { reason }, ipAddress: ip });
  return getTimesheet(id);
}
