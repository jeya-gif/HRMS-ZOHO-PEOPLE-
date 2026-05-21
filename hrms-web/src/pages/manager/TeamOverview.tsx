import { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Table } from '../../components/ui/Table';
import { useAuthStore } from '../../store/authStore';
import { employeeService } from '../../services/employee.service';
import { reportService } from '../../services/report.service';

export function TeamOverview() {
  const { user } = useAuthStore();
  const [team, setTeam] = useState<Record<string, unknown>[]>([]);
  const [attendance, setAttendance] = useState<Record<string, unknown>[]>([]);

  useEffect(() => {
    if (!user?.employee_id) return;
    employeeService.team(user.employee_id).then((r) => setTeam(r.data.data as Record<string, unknown>[]));
    reportService.attendanceTeam().then((r) => setAttendance(r.data.data as Record<string, unknown>[]));
  }, [user?.employee_id]);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-[var(--heading)]">Team Overview</h1>
      <Card title="My Team" className="mb-6">
        <Table
          data={team}
          columns={[
            { key: 'employee_code', header: 'Code' },
            { key: 'first_name', header: 'First Name' },
            { key: 'last_name', header: 'Last Name' },
            { key: 'department_name', header: 'Department' },
            { key: 'position_title', header: 'Position' },
          ]}
        />
      </Card>
      <Card title="Team Attendance">
        <Table
          data={attendance.slice(0, 20)}
          columns={[
            { key: 'employee_code', header: 'Code' },
            { key: 'first_name', header: 'Name', render: (r) => `${r.first_name} ${r.last_name}` },
            { key: 'attendance_date', header: 'Date' },
            { key: 'status', header: 'Status' },
          ]}
        />
      </Card>
    </div>
  );
}
