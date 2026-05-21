-- Reference schema for HRMS (align with your SSMS database)
-- Run only if tables do not exist yet.

IF NOT EXISTS (SELECT 1 FROM sys.schemas WHERE name = 'core') EXEC('CREATE SCHEMA core');
IF NOT EXISTS (SELECT 1 FROM sys.schemas WHERE name = 'ops') EXEC('CREATE SCHEMA ops');
IF NOT EXISTS (SELECT 1 FROM sys.schemas WHERE name = 'hr') EXEC('CREATE SCHEMA hr');
IF NOT EXISTS (SELECT 1 FROM sys.schemas WHERE name = 'audit') EXEC('CREATE SCHEMA audit');
GO

-- core.Roles
IF OBJECT_ID('core.Roles', 'U') IS NULL
CREATE TABLE core.Roles (
    role_id INT IDENTITY(1,1) PRIMARY KEY,
    role_name NVARCHAR(50) NOT NULL UNIQUE,
    description NVARCHAR(255) NULL,
    created_at DATETIME2 DEFAULT SYSUTCDATETIME()
);
GO

-- core.Users
IF OBJECT_ID('core.Users', 'U') IS NULL
CREATE TABLE core.Users (
    user_id INT IDENTITY(1,1) PRIMARY KEY,
    email NVARCHAR(255) NOT NULL UNIQUE,
    password_hash NVARCHAR(255) NOT NULL,
    first_name NVARCHAR(100) NOT NULL,
    last_name NVARCHAR(100) NOT NULL,
    is_active BIT NOT NULL DEFAULT 1,
    created_at DATETIME2 DEFAULT SYSUTCDATETIME(),
    updated_at DATETIME2 NULL
);
GO

-- core.UserRoles
IF OBJECT_ID('core.UserRoles', 'U') IS NULL
CREATE TABLE core.UserRoles (
    user_role_id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL REFERENCES core.Users(user_id),
    role_id INT NOT NULL REFERENCES core.Roles(role_id),
    assigned_at DATETIME2 DEFAULT SYSUTCDATETIME(),
    UNIQUE(user_id, role_id)
);
GO

-- ops.Departments
IF OBJECT_ID('ops.Departments', 'U') IS NULL
CREATE TABLE ops.Departments (
    department_id INT IDENTITY(1,1) PRIMARY KEY,
    department_name NVARCHAR(150) NOT NULL,
    description NVARCHAR(500) NULL,
    is_active BIT NOT NULL DEFAULT 1,
    created_at DATETIME2 DEFAULT SYSUTCDATETIME()
);
GO

-- ops.Locations
IF OBJECT_ID('ops.Locations', 'U') IS NULL
CREATE TABLE ops.Locations (
    location_id INT IDENTITY(1,1) PRIMARY KEY,
    location_name NVARCHAR(150) NOT NULL,
    address NVARCHAR(500) NULL,
    city NVARCHAR(100) NULL,
    country NVARCHAR(100) NULL,
    is_active BIT NOT NULL DEFAULT 1,
    created_at DATETIME2 DEFAULT SYSUTCDATETIME()
);
GO

-- ops.JobPositions
IF OBJECT_ID('ops.JobPositions', 'U') IS NULL
CREATE TABLE ops.JobPositions (
    job_position_id INT IDENTITY(1,1) PRIMARY KEY,
    position_title NVARCHAR(150) NOT NULL,
    department_id INT NULL REFERENCES ops.Departments(department_id),
    description NVARCHAR(500) NULL,
    is_active BIT NOT NULL DEFAULT 1,
    created_at DATETIME2 DEFAULT SYSUTCDATETIME()
);
GO

-- core.Employees
IF OBJECT_ID('core.Employees', 'U') IS NULL
CREATE TABLE core.Employees (
    employee_id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL UNIQUE REFERENCES core.Users(user_id),
    employee_code NVARCHAR(50) NOT NULL UNIQUE,
    department_id INT NULL REFERENCES ops.Departments(department_id),
    location_id INT NULL REFERENCES ops.Locations(location_id),
    job_position_id INT NULL REFERENCES ops.JobPositions(job_position_id),
    manager_id INT NULL,
    hire_date DATE NULL,
    phone NVARCHAR(30) NULL,
    date_of_birth DATE NULL,
    gender NVARCHAR(20) NULL,
    status NVARCHAR(30) NOT NULL DEFAULT 'Active',
    created_at DATETIME2 DEFAULT SYSUTCDATETIME(),
    updated_at DATETIME2 NULL
);
GO

-- hr.LeaveTypes
IF OBJECT_ID('hr.LeaveTypes', 'U') IS NULL
CREATE TABLE hr.LeaveTypes (
    leave_type_id INT IDENTITY(1,1) PRIMARY KEY,
    type_name NVARCHAR(100) NOT NULL,
    description NVARCHAR(500) NULL,
    max_days_per_year INT NOT NULL DEFAULT 0,
    is_paid BIT NOT NULL DEFAULT 1,
    is_active BIT NOT NULL DEFAULT 1,
    created_at DATETIME2 DEFAULT SYSUTCDATETIME()
);
GO

-- hr.LeaveBalances
IF OBJECT_ID('hr.LeaveBalances', 'U') IS NULL
CREATE TABLE hr.LeaveBalances (
    leave_balance_id INT IDENTITY(1,1) PRIMARY KEY,
    employee_id INT NOT NULL REFERENCES core.Employees(employee_id),
    leave_type_id INT NOT NULL REFERENCES hr.LeaveTypes(leave_type_id),
    year INT NOT NULL,
    allocated_days DECIMAL(5,2) NOT NULL DEFAULT 0,
    used_days DECIMAL(5,2) NOT NULL DEFAULT 0,
    remaining_days AS (allocated_days - used_days) PERSISTED,
    UNIQUE(employee_id, leave_type_id, year)
);
GO

-- hr.LeaveRequests
IF OBJECT_ID('hr.LeaveRequests', 'U') IS NULL
CREATE TABLE hr.LeaveRequests (
    leave_request_id INT IDENTITY(1,1) PRIMARY KEY,
    employee_id INT NOT NULL REFERENCES core.Employees(employee_id),
    leave_type_id INT NOT NULL REFERENCES hr.LeaveTypes(leave_type_id),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_days DECIMAL(5,2) NOT NULL,
    reason NVARCHAR(1000) NULL,
    status NVARCHAR(30) NOT NULL DEFAULT 'Pending',
    approved_by INT NULL,
    approved_at DATETIME2 NULL,
    rejection_reason NVARCHAR(500) NULL,
    created_at DATETIME2 DEFAULT SYSUTCDATETIME(),
    updated_at DATETIME2 NULL
);
GO

-- hr.Shifts
IF OBJECT_ID('hr.Shifts', 'U') IS NULL
CREATE TABLE hr.Shifts (
    shift_id INT IDENTITY(1,1) PRIMARY KEY,
    shift_name NVARCHAR(100) NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    is_active BIT NOT NULL DEFAULT 1
);
GO

-- hr.AttendanceRecords
IF OBJECT_ID('hr.AttendanceRecords', 'U') IS NULL
CREATE TABLE hr.AttendanceRecords (
    attendance_id INT IDENTITY(1,1) PRIMARY KEY,
    employee_id INT NOT NULL REFERENCES core.Employees(employee_id),
    attendance_date DATE NOT NULL,
    check_in DATETIME2 NULL,
    check_out DATETIME2 NULL,
    status NVARCHAR(30) NOT NULL DEFAULT 'Present',
    notes NVARCHAR(500) NULL,
    created_at DATETIME2 DEFAULT SYSUTCDATETIME(),
    UNIQUE(employee_id, attendance_date)
);
GO

-- hr.Timesheets
IF OBJECT_ID('hr.Timesheets', 'U') IS NULL
CREATE TABLE hr.Timesheets (
    timesheet_id INT IDENTITY(1,1) PRIMARY KEY,
    employee_id INT NOT NULL REFERENCES core.Employees(employee_id),
    week_start DATE NOT NULL,
    week_end DATE NOT NULL,
    total_hours DECIMAL(6,2) NOT NULL DEFAULT 0,
    status NVARCHAR(30) NOT NULL DEFAULT 'Draft',
    submitted_at DATETIME2 NULL,
    approved_by INT NULL,
    approved_at DATETIME2 NULL,
    rejection_reason NVARCHAR(500) NULL,
    created_at DATETIME2 DEFAULT SYSUTCDATETIME(),
    updated_at DATETIME2 NULL
);
GO

-- hr.TimesheetEntries
IF OBJECT_ID('hr.TimesheetEntries', 'U') IS NULL
CREATE TABLE hr.TimesheetEntries (
    entry_id INT IDENTITY(1,1) PRIMARY KEY,
    timesheet_id INT NOT NULL REFERENCES hr.Timesheets(timesheet_id) ON DELETE CASCADE,
    entry_date DATE NOT NULL,
    hours_worked DECIMAL(5,2) NOT NULL,
    project_name NVARCHAR(200) NULL,
    description NVARCHAR(1000) NULL,
    created_at DATETIME2 DEFAULT SYSUTCDATETIME()
);
GO

-- hr.Appraisals
IF OBJECT_ID('hr.Appraisals', 'U') IS NULL
CREATE TABLE hr.Appraisals (
    appraisal_id INT IDENTITY(1,1) PRIMARY KEY,
    employee_id INT NOT NULL REFERENCES core.Employees(employee_id),
    reviewer_id INT NULL REFERENCES core.Employees(employee_id),
    review_period NVARCHAR(50) NOT NULL,
    rating DECIMAL(3,2) NULL,
    comments NVARCHAR(2000) NULL,
    status NVARCHAR(30) NOT NULL DEFAULT 'Draft',
    created_at DATETIME2 DEFAULT SYSUTCDATETIME()
);
GO

-- hr.Documents
IF OBJECT_ID('hr.Documents', 'U') IS NULL
CREATE TABLE hr.Documents (
    document_id INT IDENTITY(1,1) PRIMARY KEY,
    employee_id INT NOT NULL REFERENCES core.Employees(employee_id),
    document_name NVARCHAR(255) NOT NULL,
    document_type NVARCHAR(100) NOT NULL,
    file_url NVARCHAR(1000) NOT NULL,
    uploaded_by INT NULL,
    uploaded_at DATETIME2 DEFAULT SYSUTCDATETIME(),
    is_active BIT NOT NULL DEFAULT 1
);
GO

-- audit.AuditLogs
IF OBJECT_ID('audit.AuditLogs', 'U') IS NULL
CREATE TABLE audit.AuditLogs (
    audit_log_id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NULL,
    action NVARCHAR(100) NOT NULL,
    entity_type NVARCHAR(100) NOT NULL,
    entity_id INT NULL,
    details NVARCHAR(MAX) NULL,
    ip_address NVARCHAR(50) NULL,
    created_at DATETIME2 DEFAULT SYSUTCDATETIME()
);
GO

-- Seed roles
IF NOT EXISTS (SELECT 1 FROM core.Roles WHERE role_name = 'Admin')
INSERT INTO core.Roles (role_name, description) VALUES
('Admin', 'Full system access'),
('HR', 'HR operations'),
('Manager', 'Team management'),
('Employee', 'Self-service');
GO
