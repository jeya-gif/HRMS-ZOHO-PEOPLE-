import odbc from 'odbc';
import config from '../config/index.js';

let pool = null;

/** ODBC connection string — works with MIRAL\SQLEXPRESS + Windows auth (same as sqlcmd -E -C) */
export function getConnectionString() {
  const { db } = config;
  const server = db.server.includes('\\') ? db.server : db.server;
  const driver = process.env.DB_ODBC_DRIVER || 'ODBC Driver 18 for SQL Server';
  const trust = db.options.trustServerCertificate ? 'TrustServerCertificate=yes;' : '';
  const encrypt = db.options.encrypt ? 'Encrypt=yes;' : 'Encrypt=no;';

  if (db.useWindowsAuth) {
    return (
      `Driver={${driver}};` +
      `Server=${server};` +
      `Database=${db.database};` +
      `Trusted_Connection=yes;` +
      `${trust}${encrypt}`
    );
  }

  return (
    `Driver={${driver}};` +
    `Server=${server};` +
    `Database=${db.database};` +
    `UID=${db.user};` +
    `PWD=${db.password};` +
    `${trust}${encrypt}`
  );
}

export function getSqlConfig() {
  const { db } = config;
  return {
    connectionString: getConnectionString(),
    server: db.server,
    database: db.database,
    useWindowsAuth: db.useWindowsAuth,
    user: db.user,
  };
}

/** Convert @named params (mssql style) to ODBC ? placeholders */
function toOdbcQuery(text, params = {}) {
  const order = [];
  const sql = text.replace(/@(\w+)/g, (match, name) => {
    if (!Object.prototype.hasOwnProperty.call(params, name)) return match;
    order.push(name);
    return '?';
  });
  const values = order.map((name) => (params[name] === undefined ? null : params[name]));
  return { sql, values };
}

export async function getPool() {
  if (pool) return pool;
  const connectionString = getConnectionString();
  try {
    pool = await odbc.pool(connectionString, { initialSize: 1, maxSize: 10 });
  } catch (err) {
    const fallback = connectionString.replace(
      'ODBC Driver 18 for SQL Server',
      'ODBC Driver 17 for SQL Server'
    );
    if (fallback !== connectionString) {
      pool = await odbc.pool(fallback, { initialSize: 1, maxSize: 10 });
    } else {
      throw err;
    }
  }
  return pool;
}

function throwDbError(err) {
  if (err?.odbcErrors?.length) {
    const msg = err.odbcErrors.map((e) => e.message).join(' ');
    const e = new Error(msg);
    const code = err.odbcErrors[0]?.code;
    if (code === 2627 || code === 2601) e.status = 409;
    else if (code === 515 || code === 547) e.status = 400;
    throw e;
  }
  throw err;
}

export async function query(text, params = {}) {
  const p = await getPool();
  const { sql, values } = toOdbcQuery(text, params);
  try {
    const result = await p.query(sql, values);
    return {
      recordset: result,
      rowsAffected: result.length,
    };
  } catch (err) {
    throwDbError(err);
  }
}

/** Run multiple statements in one ODBC transaction */
export async function withTransaction(fn) {
  const p = await getPool();
  const connection = await p.connect();
  await connection.beginTransaction();

  const txQuery = async (text, params = {}) => {
    const { sql, values } = toOdbcQuery(text, params);
    try {
      const result = await connection.query(sql, values);
      return { recordset: result, rowsAffected: result.length };
    } catch (err) {
      throwDbError(err);
    }
  };

  try {
    const result = await fn(txQuery);
    await connection.commit();
    return result;
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    await connection.close();
  }
}

export async function testConnection() {
  const result = await query('SELECT DB_NAME() AS db_name, @@SERVERNAME AS server_name');
  const tables = await query(
    `SELECT TABLE_SCHEMA, TABLE_NAME
     FROM INFORMATION_SCHEMA.TABLES
     WHERE TABLE_SCHEMA IN ('core','ops','hr','audit')
     ORDER BY TABLE_SCHEMA, TABLE_NAME`
  );
  return {
    ...result.recordset[0],
    tables: tables.recordset,
    tableCount: tables.recordset.length,
  };
}
