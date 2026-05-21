import { query } from '../db/pool.js';
import { C } from '../db/schema.js';

const D = C.departments;
const L = C.locations;
const J = C.jobPositions;

export async function getDepartments() {
  return (await query(`SELECT * FROM ${D.table} ORDER BY ${D.name}`)).recordset;
}

export async function createDepartment(data) {
  const r = await query(
    `INSERT INTO ${D.table} (${D.name}, code) OUTPUT INSERTED.* VALUES (@name, @code)`,
    { name: data.department_name, code: data.code || data.department_name?.slice(0, 10) }
  );
  return r.recordset[0];
}

export async function updateDepartment(id, data) {
  await query(
    `UPDATE ${D.table} SET ${D.name} = COALESCE(@name, ${D.name}) WHERE ${D.id} = @id`,
    { id, name: data.department_name ?? null }
  );
  return (await query(`SELECT * FROM ${D.table} WHERE ${D.id} = @id`, { id })).recordset[0];
}

export async function deleteDepartment(id) {
  await query(`DELETE FROM ${D.table} WHERE ${D.id} = @id`, { id });
}

export async function getLocations() {
  return (await query(`SELECT * FROM ${L.table} ORDER BY ${L.name}`)).recordset;
}

export async function createLocation(data) {
  const r = await query(
    `INSERT INTO ${L.table} (${L.name}, address, city, state, country)
     OUTPUT INSERTED.* VALUES (@name, @address, @city, @state, @country)`,
    {
      name: data.location_name,
      address: data.address ?? null,
      city: data.city ?? null,
      state: data.state ?? null,
      country: data.country ?? null,
    }
  );
  return r.recordset[0];
}

export async function updateLocation(id, data) {
  await query(
    `UPDATE ${L.table} SET ${L.name} = COALESCE(@name, ${L.name}),
      address = COALESCE(@address, address), city = COALESCE(@city, city),
      country = COALESCE(@country, country) WHERE ${L.id} = @id`,
    {
      id,
      name: data.location_name ?? null,
      address: data.address ?? null,
      city: data.city ?? null,
      country: data.country ?? null,
    }
  );
  return (await query(`SELECT * FROM ${L.table} WHERE ${L.id} = @id`, { id })).recordset[0];
}

export async function deleteLocation(id) {
  await query(`DELETE FROM ${L.table} WHERE ${L.id} = @id`, { id });
}

export async function getJobPositions() {
  return (
    await query(
      `SELECT jp.*, d.${D.name} AS department_name FROM ${J.table} jp
       LEFT JOIN ${D.table} d ON d.${D.id} = jp.${J.departmentId}
       ORDER BY jp.${J.title}`
    )
  ).recordset;
}

export async function createJobPosition(data) {
  const r = await query(
    `INSERT INTO ${J.table} (${J.title}, ${J.departmentId}) OUTPUT INSERTED.*
     VALUES (@title, @deptId)`,
    { title: data.position_title, deptId: data.department_id ?? null }
  );
  return r.recordset[0];
}

export async function updateJobPosition(id, data) {
  await query(
    `UPDATE ${J.table} SET ${J.title} = COALESCE(@title, ${J.title}),
      ${J.departmentId} = COALESCE(@deptId, ${J.departmentId}) WHERE ${J.id} = @id`,
    { id, title: data.position_title ?? null, deptId: data.department_id ?? null }
  );
  return (await query(`SELECT * FROM ${J.table} WHERE ${J.id} = @id`, { id })).recordset[0];
}

export async function deleteJobPosition(id) {
  await query(`DELETE FROM ${J.table} WHERE ${J.id} = @id`, { id });
}
