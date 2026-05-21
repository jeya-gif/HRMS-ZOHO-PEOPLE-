import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Users,
  Calendar,
  Clock,
  FileText,
  Building2,
  MapPin,
  Briefcase,
  Shield,
  ClipboardList,
  UserCircle,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useUiStore } from '../../store/uiStore';

type NavItem = { to: string; label: string; icon: React.ElementType; roles: string[] };

const navItems: NavItem[] = [
  { to: '/employee', label: 'Dashboard', icon: LayoutDashboard, roles: ['Employee', 'Manager', 'HR', 'Admin'] },
  { to: '/employee/profile', label: 'Profile', icon: UserCircle, roles: ['Employee'] },
  { to: '/employee/leave', label: 'Leave', icon: Calendar, roles: ['Employee'] },
  { to: '/employee/timesheet', label: 'Timesheet', icon: Clock, roles: ['Employee'] },
  { to: '/employee/documents', label: 'Documents', icon: FileText, roles: ['Employee'] },
  { to: '/manager', label: 'Manager Home', icon: LayoutDashboard, roles: ['Manager', 'Admin'] },
  { to: '/manager/team', label: 'Team', icon: Users, roles: ['Manager', 'Admin'] },
  { to: '/manager/approvals', label: 'Approvals', icon: ClipboardList, roles: ['Manager', 'Admin'] },
  { to: '/hr', label: 'HR Central', icon: LayoutDashboard, roles: ['HR', 'Admin'] },
  { to: '/hr/employees', label: 'Employees', icon: Users, roles: ['HR', 'Admin'] },
  { to: '/hr/leave', label: 'Leave Mgmt', icon: Calendar, roles: ['HR', 'Admin'] },
  { to: '/hr/attendance', label: 'Attendance', icon: Clock, roles: ['HR', 'Admin'] },
  { to: '/admin', label: 'Admin', icon: Shield, roles: ['Admin'] },
  { to: '/admin/departments', label: 'Departments', icon: Building2, roles: ['Admin', 'HR'] },
  { to: '/admin/locations', label: 'Locations', icon: MapPin, roles: ['Admin', 'HR'] },
  { to: '/admin/positions', label: 'Positions', icon: Briefcase, roles: ['Admin', 'HR'] },
  { to: '/admin/audit', label: 'Audit Logs', icon: FileText, roles: ['Admin', 'HR'] },
];

export function Sidebar() {
  const { hasRole, user } = useAuthStore();
  const { sidebarOpen } = useUiStore();
  const role = useAuthStore.getState().primaryRole();

  const visible = navItems.filter((item) => item.roles.some((r) => hasRole(r)));

  return (
    <motion.aside
      initial={false}
      animate={{ width: sidebarOpen ? 260 : 72 }}
      className="fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-[var(--border)] bg-[var(--surface)]"
    >
      <div className="flex h-16 items-center gap-2 border-b border-[var(--border)] px-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--primary)] text-sm font-bold text-white">
          H
        </div>
        {sidebarOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <p className="text-sm font-semibold text-[var(--heading)]">HRMS</p>
            <p className="text-xs text-[var(--text-muted)]">{role}</p>
          </motion.div>
        )}
      </div>
      <nav className="flex-1 overflow-y-auto p-3">
        {visible.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to.split('/').length <= 2}
            className={({ isActive }) =>
              `mb-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                isActive
                  ? 'bg-[var(--primary-light)] font-medium text-[var(--primary)]'
                  : 'text-[var(--text)] hover:bg-[var(--surface-hover)]'
              }`
            }
          >
            <item.icon size={18} />
            {sidebarOpen && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>
      {sidebarOpen && user && (
        <div className="border-t border-[var(--border)] p-4 text-xs text-[var(--text-muted)]">
          {user.first_name} {user.last_name}
        </div>
      )}
    </motion.aside>
  );
}
