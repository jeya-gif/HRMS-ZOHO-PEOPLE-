# Fix HRMS Database Connection

## What was wrong (fixed)

1. **Connection** — Node `mssql`/TCP could not reach SQL Express (TCP off, SQL Browser stopped). The API now uses **ODBC Driver 18** (same as SSMS/sqlcmd).
2. **Schema** — Your `HRMS_DB` uses different column names than the original template (e.g. `core.Roles.name` not `role_name`, GUID ids). All services were updated to match your real tables.

## Run the app

Double-click **`run.bat`** in the project root.

## Login credentials (web app)

| Field | Value |
|-------|--------|
| **URL** | http://localhost:5173 |
| **Email** | `admin@hrms.com` |
| **Password** | `Admin@123` |

Create the admin user once:

```bat
cd hrms-api
npm run seed
```

## Database connection (`.env`)

**Recommended — Windows login (your PC user `MIRAL\dell`):**

```env
DB_SERVER=MIRAL\SQLEXPRESS
DB_NAME=HRMS_DB
DB_USE_WINDOWS_AUTH=true
```

No password needed; Windows authenticates you automatically.

**Alternative — SQL Server login (`sa`):**

1. SSMS → Server → Properties → Security → **SQL Server and Windows Authentication mode**
2. Security → Logins → `sa` → set password, enable login
3. Restart SQL Server service
4. In `hrms-api\.env`:

```env
DB_USE_WINDOWS_AUTH=false
DB_USER=sa
DB_PASSWORD=YourSaPasswordHere
```

## Test connection

```bat
cd hrms-api
npm run test:db
```

Should print `Connection OK` and `Connected DB: HRMS_DB`.

## Optional: enable TCP (not required anymore)

Only if you want to use tools that require TCP:

1. Open **SQL Server Configuration Manager**
2. SQL Server Network Configuration → Protocols for SQLEXPRESS → enable **TCP/IP**
3. TCP/IP Properties → IPAll → set **TCP Port** = `1433`
4. Restart **SQL Server (SQLEXPRESS)**
5. Start **SQL Server Browser** service

Then you can set `DB_PORT=1433` and `DB_SERVER=localhost` in `.env`.
