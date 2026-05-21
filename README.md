# HRMS - Human Resource Management System

Full-stack HRMS similar to Zoho People with role-based dashboards, JWT auth, and SQL Server backend.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | Node.js, Express, mssql, JWT, bcrypt, Joi |
| Frontend | React 19, Vite, TypeScript, Tailwind CSS 4, Framer Motion, Zustand |
| Database | SQL Server (SSMS) - schemas: `core`, `ops`, `hr`, `audit` |

## Project Structure

```
HRMS/
├── hrms-api/          # Backend API
├── hrms-web/          # React frontend
├── database/          # SQL reference schema + seed scripts
└── postman/           # Postman collection
```

## Prerequisites

- Node.js 18+
- SQL Server (SSMS) with database `HRMS_DB` on `MIRAL\SQLEXPRESS` (or update `.env`)
- npm

## Database Setup

1. Open SSMS — your database is `HRMS_DB` on `MIRAL\SQLEXPRESS` (see Object Explorer).
2. Run `database/schema-reference.sql` to create schemas/tables (skip if your DB already exists).
3. Ensure table/column names match the script (backend uses exact names from spec).

### Seed Admin User

```bash
cd hrms-api
cp .env.example .env
# Edit .env with your SQL Server credentials
npm install
node scripts/seed-admin.js
```

Default admin: **admin@hrms.com** / **Admin@123**

## One-click start (Windows)

Double-click **`run.bat`** in the project root. It will:

1. Start SQL Server Express (if stopped)
2. Install npm packages (first run)
3. Test connection to `HRMS_DB`
4. Seed admin user (if missing)
5. Open API + frontend in separate windows and launch the browser

## Backend Setup

```bash
cd hrms-api
cp .env.example .env
```

Edit `.env` (matches your SSMS screenshot):

```env
PORT=5000
DB_SERVER=MIRAL\SQLEXPRESS
DB_NAME=HRMS_DB
DB_USE_WINDOWS_AUTH=true
DB_TRUST_SERVER_CERTIFICATE=true
JWT_SECRET=your-long-secret-key
```

Test DB only: `npm run test:db`  
Verify API + DB: `GET http://localhost:5000/api/health/db`

Start API:

```bash
npm install
npm run dev
```

API base: `http://localhost:5000/api`

Health check: `GET http://localhost:5000/api/health`

## Frontend Setup

```bash
cd hrms-web
npm install
npm run dev
```

App: `http://localhost:5173`

`.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

## Roles & Dashboards

| Role | Dashboard | Access |
|------|-----------|--------|
| Admin | `/admin` | Full system + HR + OPS |
| HR | `/hr` | Employees, leave, attendance, docs |
| Manager | `/manager` | Team, approvals, attendance |
| Employee | `/employee` | Self-service profile, leave, timesheet |

## API Endpoints (Summary)

### Auth
- `POST /api/auth/login`
- `POST /api/auth/register` (Admin only)
- `GET /api/auth/me`

### Users, Employees, OPS, Leave, Attendance, Timesheets, Documents, Audit
See `postman/HRMS.postman_collection.json` for full list with sample bodies.

## Audit Logging

Automatic logs to `audit.AuditLogs` for:
- Employee created/updated
- Leave approved/rejected
- Timesheet approved/rejected
- Document uploaded
- User role assigned

## Security

- Passwords hashed with bcrypt in `core.Users.password_hash`
- JWT in localStorage (frontend)
- Parameterized SQL queries only
- `authMiddleware` + `roleMiddleware` on protected routes

## Testing with Postman

Import `postman/HRMS.postman_collection.json`, set variable `baseUrl` = `http://localhost:5000/api`, login to get token, set `token` variable.

## Production Build

```bash
cd hrms-web && npm run build
cd hrms-api && npm start
```

## Troubleshooting

- **DB connection failed**: Check SQL Server TCP, credentials, `DB_TRUST_SERVER_CERTIFICATE=true` for local dev.
- **401 on APIs**: Login again; token may be expired.
- **Employee features fail**: User must have row in `core.Employees` linked via `user_id`.

## License

MIT - educational/demo use.
"# HRMS-ZOHO-PEOPLE-" 
