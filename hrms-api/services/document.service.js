import { query } from '../db/pool.js';
import { C } from '../db/schema.js';
import { newId } from '../db/ids.js';
import { logAudit } from './audit.service.js';

const D = C.documents;
const E = C.employees;

export async function createDocument(data, actorUserId, ip) {
  const documentId = newId();
  const r = await query(
    `INSERT INTO ${D.table} (${D.id}, ${D.employeeId}, ${D.title}, ${D.type}, ${D.fileUrl}, ${D.uploadedBy})
     OUTPUT INSERTED.*
     VALUES (@docId, @empId, @title, @type, @url, @uploadedBy)`,
    {
      docId: documentId,
      empId: data.employee_id,
      title: data.document_name,
      type: data.document_type,
      url: data.file_url,
      uploadedBy: actorUserId,
    }
  );
  const doc = r.recordset[0];
  doc.document_name = doc.title;
  doc.document_type = doc.doc_type;
  await logAudit({
    userId: actorUserId,
    action: 'DOCUMENT_UPLOADED',
    entityType: 'hr.Documents',
    entityId: documentId,
    details: { title: data.document_name },
    ipAddress: ip,
  });
  return doc;
}

export async function getMyDocuments(employeeId) {
  const rows = (
    await query(
      `SELECT *, ${D.title} AS document_name, ${D.type} AS document_type FROM ${D.table}
       WHERE ${D.employeeId} = @empId ORDER BY uploaded_at DESC`,
      { empId: employeeId }
    )
  ).recordset;
  return rows;
}

export async function getAllDocuments() {
  return (
    await query(
      `SELECT d.*, d.${D.title} AS document_name, d.${D.type} AS document_type,
        e.${E.firstName} AS first_name, e.${E.lastName} AS last_name, e.${E.code} AS employee_code
       FROM ${D.table} d
       JOIN ${E.table} e ON e.${E.id} = d.${D.employeeId}
       ORDER BY d.uploaded_at DESC`
    )
  ).recordset;
}

export async function deleteDocument(id) {
  await query(`DELETE FROM ${D.table} WHERE ${D.id} = @id`, { id });
  return { document_id: id, deleted: true };
}
