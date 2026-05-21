import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../components/ui/Card';
import { useAuthStore } from '../../store/authStore';
import { employeeService } from '../../services/employee.service';
import { leaveService } from '../../services/leave.service';
import { timesheetService } from '../../services/timesheet.service';

export function ManagerDashboard() {
  const { user } = useAuthStore();
  const [teamCount, setTeamCount] = useState(0);
  const [pendingLeave, setPendingLeave] = useState(0);
  const [pendingTs, setPendingTs] = useState(0);

  useEffect(() => {
    if (!user?.employee_id) return;
    employeeService.team(user.employee_id).then((r) => setTeamCount(r.data.data.length));
    leaveService.teamRequests().then((r) => setPendingLeave(r.data.data.length));
    timesheetService.team().then((r) => setPendingTs(r.data.data.length));
  }, [user?.employee_id]);

  const stats = [
    { label: 'Team Members', value: teamCount },
    { label: 'Pending Leave', value: pendingLeave },
    { label: 'Pending Timesheets', value: pendingTs },
  ];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-[var(--heading)]">Manager Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-3">
        {stats.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card>
              <p className="text-sm text-[var(--text-muted)]">{s.label}</p>
              <p className="text-2xl font-bold text-[var(--heading)]">{s.value}</p>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
