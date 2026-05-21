import { getSqlConfig, testConnection } from '../db/pool.js';

async function main() {
  const cfg = getSqlConfig();
  console.log('Connecting via ODBC (same driver as SSMS/sqlcmd)...');
  console.log(`  Server:   ${cfg.server}`);
  console.log(`  Database: ${cfg.database}`);
  console.log(`  Auth:     ${cfg.useWindowsAuth ? 'Windows (Integrated)' : `SQL (${cfg.user})`}`);

  const info = await testConnection();
  console.log('\nConnection OK');
  console.log(`  Connected DB: ${info.db_name}`);
  console.log(`  Server name:  ${info.server_name}`);
  console.log(`  HRMS tables:  ${info.tableCount} (core/ops/hr/audit)`);

  if (info.tableCount < 18) {
    console.warn('\nWarning: Expected ~18 tables. Run database/schema-reference.sql in SSMS if needed.');
  }

  const roles = await import('../db/pool.js').then((m) =>
    m.query(`SELECT name FROM core.Roles`)
  );
  console.log(`  Roles:        ${roles.recordset.map((r) => r.name).join(', ') || 'none'}`);

  const users = await import('../db/pool.js').then((m) =>
    m.query(`SELECT email FROM core.Users WHERE email = 'admin@hrms.com'`)
  );
  if (users.recordset.length) {
    console.log('  Admin user:   admin@hrms.com (password: Admin@123)');
  } else {
    console.log('  Admin user:   not found — run: npm run seed');
  }

  process.exit(0);
}

main().catch((err) => {
  console.error('\nDatabase connection FAILED');
  console.error(err.message || err);
  console.error('\n--- How to fix ---');
  console.error('1. Confirm SSMS connects to MIRAL\\SQLEXPRESS and database HRMS_DB');
  console.error('2. hrms-api\\.env should have:');
  console.error('     DB_SERVER=MIRAL\\SQLEXPRESS');
  console.error('     DB_NAME=HRMS_DB');
  console.error('     DB_USE_WINDOWS_AUTH=true');
  console.error('3. Or use SQL login (enable Mixed Mode in SSMS):');
  console.error('     DB_USE_WINDOWS_AUTH=false');
  console.error('     DB_USER=sa');
  console.error('     DB_PASSWORD=YourPassword');
  console.error('4. Install "ODBC Driver 18 for SQL Server" if missing (sqlcmd already uses it)');
  process.exit(1);
});
