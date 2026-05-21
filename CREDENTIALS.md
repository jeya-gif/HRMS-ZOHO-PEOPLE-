# HRMS Demo Login Credentials

Run once after setup (from project root or `hrms-api`):

```bat
cd hrms-api
npm run seed:all
```

| Role | Email | Password | Dashboard route |
|------|-------|----------|-----------------|
| **Admin** | admin@hrms.com | Admin@123 | `/admin` |
| **HR** | hr@hrms.com | HR@123 | `/hr` |
| **Manager** | manager@hrms.com | Manager@123 | `/manager` |
| **Employee** | (created by Admin/HR) | (set on create) | `/employee` |

## Where to approve leave

| Role | Menu | Path |
|------|------|------|
| Admin / HR | **Leave Mgmt** | `/hr/leave` — all company requests |
| Manager | **Approvals** | `/manager/approvals` — direct reports only |
| Employee | **Leave** → history | `/employee/leave` |

## Employee self-service

Employees need a row in `core.Employees` linked to their user. New employees created via **HR → Employees** (full form) get leave balances automatically.

## Leave types (dropdown)

Seeded by `npm run seed:demo`: Annual, Sick, Casual, Unpaid, Maternity, Work From Home.
