import { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Table } from '../../components/ui/Table';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { reportService } from '../../services/report.service';

export function HRAttendance() {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [filters, setFilters] = useState({ employee_id: '', from: '', to: '', status: '' });

  const load = () =>
    reportService.attendanceAll({
      employee_id: filters.employee_id,
      from: filters.from,
      to: filters.to,
      status: filters.status,
    }).then((r) => setRows(r.data.data as Record<string, unknown>[]));

  useEffect(() => { load(); }, []);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-[var(--heading)]">Attendance Monitoring</h1>
      <Card className="mb-4">
        <div className="grid gap-3 md:grid-cols-4">
          <Input label="Employee ID" value={filters.employee_id} onChange={(e) => setFilters({ ...filters, employee_id: e.target.value })} />
          <Input label="From" type="date" value={filters.from} onChange={(e) => setFilters({ ...filters, from: e.target.value })} />
          <Input label="To" type="date" value={filters.to} onChange={(e) => setFilters({ ...filters, to: e.target.value })} />
          <div className="flex items-end"><Button onClick={load}>Filter</Button></div>
        </div>
      </Card>
      <Card>
        <Table
          data={rows}
          columns={[
            { key: 'employee_code', header: 'Code' },
            { key: 'first_name', header: 'Name', render: (r) => `${r.first_name} ${r.last_name}` },
            { key: 'attendance_date', header: 'Date' },
            { key: 'check_in', header: 'Check In' },
            { key: 'check_out', header: 'Check Out' },
            { key: 'status', header: 'Status' },
          ]}
        />
      </Card>
    </div>
  );
}
