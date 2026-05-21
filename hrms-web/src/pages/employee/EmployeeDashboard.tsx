import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useAuthStore } from '../../store/authStore';
import { reportService } from '../../services/report.service';
import { leaveService } from '../../services/leave.service';
import { currentYear } from '../../utils/dateUtils';

export function EmployeeDashboard() {
  const { user } = useAuthStore();
  const [attendance, setAttendance] = useState<Record<string, unknown> | null>(null);
  const [balance, setBalance] = useState<Record<string, unknown>[]>([]);

  useEffect(() => {
    reportService.attendanceMy().then((r) => {
      const list = (r.data.data || []) as Record<string, unknown>[];
      const today = list.find((a) =>
        String(a.attendance_date).startsWith(new Date().toISOString().split('T')[0])
      );
      setAttendance(today || null);
    });
    if (user?.employee_id) {
      leaveService.balance(user.employee_id, currentYear()).then((r) => setBalance(r.data.data as Record<string, unknown>[]));
    }
  }, [user?.employee_id]);

  const checkIn = async () => {
    try {
      await reportService.checkIn();
      toast.success('Checked in');
      const r = await reportService.attendanceMy();
      const today = r.data.data?.[0];
      setAttendance(today as Record<string, unknown>);
    } catch (e: unknown) {
      toast.error((e as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed');
    }
  };

  const checkOut = async () => {
    try {
      await reportService.checkOut();
      toast.success('Checked out');
    } catch (e: unknown) {
      toast.error((e as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed');
    }
  };

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-[var(--heading)]">
        Welcome, {user?.first_name}
      </h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Leave Balance', value: balance.reduce((s, b) => s + Number(b.remaining_days || 0), 0) },
          { label: 'Status Today', value: attendance?.check_in ? 'Present' : 'Not checked in' },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card>
              <p className="text-sm text-[var(--text-muted)]">{stat.label}</p>
              <p className="mt-1 text-2xl font-bold text-[var(--heading)]">{stat.value}</p>
            </Card>
          </motion.div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Quick Attendance">
          <div className="flex gap-3">
            <Button onClick={checkIn}>Check In</Button>
            <Button variant="secondary" onClick={checkOut}>Check Out</Button>
          </div>
        </Card>
        <Card title="Leave Balances">
          <ul className="space-y-2 text-sm">
            {balance.map((b, i) => (
              <li key={i} className="flex justify-between">
                <span>{String(b.type_name)}</span>
                <span className="font-medium">{String(b.remaining_days)} days</span>
              </li>
            ))}
            {!balance.length && <p className="text-[var(--text-muted)]">No balances allocated</p>}
          </ul>
        </Card>
      </div>
    </div>
  );
}
