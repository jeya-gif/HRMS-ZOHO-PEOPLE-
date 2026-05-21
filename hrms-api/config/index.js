import dotenv from 'dotenv';
dotenv.config();

export default {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  db: {
    // SSMS: MIRAL\SQLEXPRESS, database HRMS_DB
    server: process.env.DB_SERVER || 'MIRAL\\SQLEXPRESS',
    database: process.env.DB_NAME || 'HRMS_DB',
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : undefined,
    useWindowsAuth: process.env.DB_USE_WINDOWS_AUTH !== 'false',
    user: process.env.DB_USER || 'sa',
    password: process.env.DB_PASSWORD || '',
    options: {
      encrypt: process.env.DB_ENCRYPT !== 'false',
      trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE !== 'false',
      enableArithAbort: true,
    },
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'dev-secret-change-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  },
  uploadDir: process.env.UPLOAD_DIR || 'uploads',
};
