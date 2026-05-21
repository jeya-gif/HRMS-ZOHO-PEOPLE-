import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Card } from '../../components/ui/Card';
import { Table } from '../../components/ui/Table';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { leaveService } from '../../services/leave.service';
import { timesheetService } from '../../services/timesheet.service';

const rid = (r: Record<string, unknown>, key: string) => String(r[key] ?? '');

export function Approvals() {
  const [leaves, setLeaves] = useState<Record<string, unknown>[]>([]);
  const [timesheets, setTimesheets] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    Promise.all([leaveService.teamRequests(), timesheetService.team()])
      .then(([l, t]) => {
        setLeaves(l.data.data as Record<string, unknown>[]);
        setTimesheets(t.data.data as Record<string, unknown>[]);
      })
      .catch(() => toast.error('Failed to load approvals'))
      .finally(() => setLoading(false));
  };
  useEffect(() => {
    load();
  }, []);

  const approveLeave = async (id: string) => {
    try {
      await leaveService.approve(id);
      toast.success('Leave approved');
      load();
    } catch {
      toast.error('Approve failed');
    }
  };
  const rejectLeave = async (id: string) => {
    try {
      await leaveService.reject(id, 'Rejected by manager');
      toast.success('Leave rejected');
      load();
    } catch {
      toast.error('Reject failed');
    }
  };
  const approveTs = async (id: string) => {
    try {
      await timesheetService.approve(id);
      toast.success('Timesheet approved');
      load();
    } catch {
      toast.error('Approve failed');
    }
  };
  const rejectTs = async (id: string) => {
    try {
      await timesheetService.reject(id, 'Rejected by manager');
      toast.success('Timesheet rejected');
      load();
    } catch {
      toast.error('Reject failed');
    }
  };

  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold text-[var(--heading)]">Team approvals</h1>
      <p className="mb-6 text-sm text-[var(--text-muted)]">
        Approve leave and timesheets for employees who report to you.
      </p>
      <Card title="Leave requests (team)" className="mb-6">
        <Table
          loading={loading}
          data={leaves}
          emptyText="No pending team leave requests."
          columns={[
            { key: 'first_name', header: 'Employee', render: (r) => `${r.first_name} ${r.last_name}` },
            { key: 'type_name', header: 'Type' },
            { key: 'start_date', header: 'Start' },
            { key: 'total_days', header: 'Days', render: (r) => String(r.total_days ?? r.duration_days ?? '') },
            { key: 'status', header: 'Status', render: (r) => <Badge status={String(r.status)} /> },
            {
              key: 'actions',
              header: 'Actions',
              render: (r) => (
                <div className="flex gap-2">
                  <Button onClick={() => approveLeave(rid(r, 'leave_request_id'))}>Approve</Button>
                  <Button variant="danger" onClick={() => rejectLeave(rid(r, 'leave_request_id'))}>
                    Reject
                  </Button>
                </div>
              ),
            },
          ]}
        />
      </Card>
      <Card title="Timesheets (team)">
        <Table
          loading={loading}
          data={timesheets}
          emptyText="No pending team timesheets."
          columns={[
            { key: 'first_name', header: 'Employee', render: (r) => `${r.first_name} ${r.last_name}` },
            { key: 'week_start', header: 'Week' },
            { key: 'total_hours', header: 'Hours' },
            { key: 'status', header: 'Status', render: (r) => <Badge status={String(r.status)} /> },
            {
              key: 'actions',
              header: 'Actions',
              render: (r) => (
                <div className="flex gap-2">
                  <Button onClick={() => approveTs(rid(r, 'timesheet_id'))}>Approve</Button>
                  <Button variant="danger" onClick={() => rejectTs(rid(r, 'timesheet_id'))}>
                    Reject
                  </Button>
                </div>
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
}
