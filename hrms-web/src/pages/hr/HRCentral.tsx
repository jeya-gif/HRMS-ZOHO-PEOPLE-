import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../components/ui/Card';
import { AttendanceChart } from '../../components/charts/AttendanceChart';
import { employeeService } from '../../services/employee.service';

export function HRCentral() {
  const [stats, setStats] = useState<Record<string, unknown>>({});

  useEffect(() => {
    employeeService.dashboardStats().then((r) => setStats(r.data.data));
  }, []);

  const cards = [
    { label: 'Employees', value: stats.totalEmployees },
    { label: 'Departments', value: stats.totalDepartments },
    { label: 'Pending Leave', value: stats.pendingLeaveRequests },
    { label: 'Present Today', value: stats.attendanceToday },
    { label: 'Pending Timesheets', value: stats.pendingTimesheets },
  ];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-[var(--heading)]">HR Central</h1>
      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
        {cards.map((c, i) => (
          <motion.div key={c.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
            <Card>
              <p className="text-sm text-[var(--text-muted)]">{c.label}</p>
              <p className="text-2xl font-bold">{String(c.value ?? 0)}</p>
            </Card>
          </motion.div>
        ))}
      </div>
      <Card title="Attendance Overview" className="mt-6">
        <AttendanceChart
          data={[
            { date: 'Mon', present: Number(stats.attendanceToday || 0) },
            { date: 'Tue', present: 0 },
            { date: 'Wed', present: 0 },
            { date: 'Thu', present: 0 },
            { date: 'Fri', present: 0 },
          ]}
        />
      </Card>
    </div>
  );
}
