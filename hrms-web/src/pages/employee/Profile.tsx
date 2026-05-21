import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../components/ui/Card';
import { useAuthStore } from '../../store/authStore';
import { authService } from '../../services/auth.service';

export function Profile() {
  const { user, setUser } = useAuthStore();
  const [employee, setEmployee] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    authService.me().then((r) => {
      setUser(r.data.data);
      setEmployee(r.data.data.employee as Record<string, unknown>);
    });
  }, [setUser]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h1 className="mb-6 text-2xl font-bold text-[var(--heading)]">My Profile</h1>
      <Card title="Personal Information">
        <dl className="grid gap-3 sm:grid-cols-2">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <dt className="text-xs text-[var(--text-muted)]">Name</dt>
            <dd>{user?.first_name} {user?.last_name}</dd>
          </motion.div>
          <div>
            <dt className="text-xs text-[var(--text-muted)]">Email</dt>
            <dd>{user?.email}</dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--text-muted)]">Employee Code</dt>
            <dd>{String(employee?.employee_code || employee?.emp_code || '-')}</dd>
          </div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.05 }}>
            <dt className="text-xs text-[var(--text-muted)]">Department</dt>
            <dd>{String(employee?.department_name || '-')}</dd>
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
            <dt className="text-xs text-[var(--text-muted)]">Position</dt>
            <dd>{String(employee?.position_title || '-')}</dd>
          </motion.div>
          <div>
            <dt className="text-xs text-[var(--text-muted)]">Location</dt>
            <dd>{String(employee?.location_name || '-')}</dd>
          </div>
        </dl>
      </Card>
    </motion.div>
  );
}
