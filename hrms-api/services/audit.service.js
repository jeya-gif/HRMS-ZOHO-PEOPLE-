import { query } from '../db/pool.js';
import { C } from '../db/schema.js';

const A = C.audit;

export async function logAudit({ userId, action, entityType, entityId, details, ipAddress }) {
  await query(
    `INSERT INTO ${A.table} (${A.userId}, ${A.action}, ${A.entityType}, ${A.entityId}, ${A.newValues}, ${A.ip})
     VALUES (@userId, @action, @entityType, @entityId, @newValues, @ipAddress)`,
    {
      userId: userId ?? null,
      action,
      entityType,
      entityId: entityId != null ? String(entityId) : null,
      newValues: details ? JSON.stringify(details) : null,
      ipAddress: ipAddress ?? null,
    }
  );
}

export async function getAuditLogs(limit = 50) {
  const result = await query(
    `SELECT TOP (@limit) al.*, u.${C.users.firstName}, u.${C.users.lastName}
     FROM ${A.table} al
     LEFT JOIN ${C.users.table} u ON u.${C.users.id} = al.${A.userId}
     ORDER BY al.created_at DESC`,
    { limit }
  );
  return result.recordset;
}
