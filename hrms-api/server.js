import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import config from './config/index.js';
import { getPool, testConnection, getSqlConfig } from './db/pool.js';
import { notFound, errorHandler } from './middlewares/error.middleware.js';
import { ensureUploadDir } from './controllers/document.controller.js';

import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import employeeRoutes from './routes/employee.routes.js';
import opsRoutes from './routes/ops.routes.js';
import leaveRoutes from './routes/leave.routes.js';
import attendanceRoutes from './routes/attendance.routes.js';
import timesheetRoutes from './routes/timesheet.routes.js';
import documentRoutes from './routes/document.routes.js';
import auditRoutes from './routes/audit.routes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

ensureUploadDir();
app.use('/uploads', express.static(path.resolve(config.uploadDir)));

app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'HRMS API is running' });
});

app.get('/api/health/db', async (_req, res, next) => {
  try {
    const info = await testConnection();
    res.json({
      success: true,
      message: 'Database connected',
      data: {
        server: getSqlConfig().server,
        database: info.db_name,
        tableCount: info.tableCount,
        tables: info.tables,
      },
    });
  } catch (err) {
    next(err);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api', opsRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/timesheets', timesheetRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/audit', auditRoutes);

app.use(notFound);
app.use(errorHandler);

async function start() {
  try {
    const info = await testConnection();
    console.log('Connected to SQL Server');
    console.log(`  Server:   ${getSqlConfig().server}`);
    console.log(`  Database: ${info.db_name}`);
    console.log(`  Tables:   ${info.tableCount} in core/ops/hr/audit`);
    app.listen(config.port, () => {
      console.log(`HRMS API listening on http://localhost:${config.port}`);
      console.log(`DB health:  http://localhost:${config.port}/api/health/db`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    console.error('Check hrms-api/.env — DB_SERVER=MIRAL\\SQLEXPRESS, DB_NAME=HRMS_DB');
    process.exit(1);
  }
}

start();
