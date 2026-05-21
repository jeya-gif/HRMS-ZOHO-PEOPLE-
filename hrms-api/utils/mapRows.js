/** Normalize DB row shapes for API / frontend */
export function mapEmployee(row) {
  if (!row) return row;
  return {
    ...row,
    employee_code: row.emp_code ?? row.employee_code,
    status:
      row.status ??
      (row.is_active === false || row.is_active === 0 ? 'Inactive' : 'Active'),
  };
}

export function mapEmployees(rows) {
  return (rows || []).map(mapEmployee);
}

export function mapLeaveRequest(row) {
  if (!row) return row;
  return {
    ...row,
    leave_request_id: row.request_id ?? row.leave_request_id,
    leave_type_id: row.type_id ?? row.leave_type_id,
    total_days: row.duration_days ?? row.total_days,
    type_name: row.type_name ?? row.name,
  };
}

export function mapLeaveRequests(rows) {
  return (rows || []).map(mapLeaveRequest);
}

export function mapLeaveType(row) {
  if (!row) return row;
  return {
    ...row,
    leave_type_id: row.type_id ?? row.leave_type_id,
    type_name: row.name ?? row.type_name,
  };
}

export function mapDepartment(row) {
  if (!row) return row;
  return {
    ...row,
    department_name: row.name ?? row.department_name,
  };
}

export function mapLocation(row) {
  if (!row) return row;
  return {
    ...row,
    location_name: row.name ?? row.location_name,
  };
}

export function mapJobPosition(row) {
  if (!row) return row;
  return {
    ...row,
    position_title: row.title ?? row.position_title,
  };
}

export function mapDocument(row) {
  if (!row) return row;
  return {
    ...row,
    document_name: row.title ?? row.document_name,
    document_type: row.doc_type ?? row.document_type,
  };
}
