import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { AppLayout } from '../components/layout/AppLayout';
import { Login } from '../pages/auth/Login';
import { NotFound } from '../pages/common/NotFound';
import { PermissionsGuard } from '../pages/common/PermissionsGuard';
import { EmployeeDashboard } from '../pages/employee/EmployeeDashboard';
import { Profile } from '../pages/employee/Profile';
import { LeaveApply } from '../pages/employee/LeaveApply';
import { LeaveHistory } from '../pages/employee/LeaveHistory';
import { TimesheetSubmit } from '../pages/employee/TimesheetSubmit';
import { EmployeeDocuments } from '../pages/employee/EmployeeDocuments';
import { ManagerDashboard } from '../pages/manager/ManagerDashboard';
import { TeamOverview } from '../pages/manager/TeamOverview';
import { Approvals } from '../pages/manager/Approvals';
import { HRCentral } from '../pages/hr/HRCentral';
import { EmployeeDirectory } from '../pages/hr/EmployeeDirectory';
import { LeavePolicies } from '../pages/hr/LeavePolicies';
import { HRAttendance } from '../pages/hr/HRAttendance';
import { AdminDashboard } from '../pages/admin/AdminDashboard';
import { Departments } from '../pages/admin/Departments';
import { Locations } from '../pages/admin/Locations';
import { JobPositionsPage } from '../pages/admin/JobPositionsPage';
import { AuditLogs } from '../pages/admin/AuditLogs';

function HomeRedirect() {
  const { token, primaryRole } = useAuthStore();
  if (!token) return <Navigate to="/login" replace />;
  const role = primaryRole();
  if (role === 'Admin') return <Navigate to="/admin" replace />;
  if (role === 'HR') return <Navigate to="/hr" replace />;
  if (role === 'Manager') return <Navigate to="/manager" replace />;
  return <Navigate to="/employee" replace />;
}

export function AppRouter() {
  const { token } = useAuthStore();

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={token ? <HomeRedirect /> : <Login />} />
        <Route element={token ? <AppLayout /> : <Navigate to="/login" />}>
          <Route index element={<HomeRedirect />} />
          <Route path="employee" element={<PermissionsGuard roles={['Employee', 'Manager', 'HR', 'Admin']}><EmployeeDashboard /></PermissionsGuard>} />
          <Route path="employee/profile" element={<Profile />} />
          <Route path="employee/leave" element={<LeaveApply />} />
          <Route path="employee/leave/history" element={<LeaveHistory />} />
          <Route path="employee/timesheet" element={<TimesheetSubmit />} />
          <Route path="employee/documents" element={<EmployeeDocuments />} />
          <Route path="manager" element={<PermissionsGuard roles={['Manager', 'Admin']}><ManagerDashboard /></PermissionsGuard>} />
          <Route path="manager/team" element={<TeamOverview />} />
          <Route path="manager/approvals" element={<Approvals />} />
          <Route path="hr" element={<PermissionsGuard roles={['HR', 'Admin']}><HRCentral /></PermissionsGuard>} />
          <Route path="hr/employees" element={<EmployeeDirectory />} />
          <Route path="hr/leave" element={<LeavePolicies />} />
          <Route path="hr/attendance" element={<HRAttendance />} />
          <Route path="admin" element={<PermissionsGuard roles={['Admin']}><AdminDashboard /></PermissionsGuard>} />
          <Route path="admin/departments" element={<Departments />} />
          <Route path="admin/locations" element={<Locations />} />
          <Route path="admin/positions" element={<JobPositionsPage />} />
          <Route path="admin/audit" element={<AuditLogs />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
