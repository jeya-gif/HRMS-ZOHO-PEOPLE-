import { useEffect, useState } from 'react';
// motion not needed
import toast from 'react-hot-toast';
import { Card } from '../../components/ui/Card';
import { Table } from '../../components/ui/Table';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { leaveService } from '../../services/leave.service';

function requestId(row: Record<string, unknown>) {
  return String(row.leave_request_id ?? row.request_id ?? '');
}

export function LeavePolicies() {
  const [types, setTypes] = useState<Record<string, unknown>[]>([]);
  const [requests, setRequests] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    Promise.all([leaveService.types(), leaveService.allRequests()])
      .then(([t, r]) => {
        setTypes(t.data.data as Record<string, unknown>[]);
        setRequests(r.data.data as Record<string, unknown>[]);
      })
      .catch(() => toast.error('Failed to load leave data'))
      .finally(() => setLoading(false));
  };
  useEffect(() => {
    load();
  }, []);

  const approve = async (id: string) => {
    try {
      await leaveService.approve(id);
      toast.success('Leave approved');
      load();
    } catch {
      toast.error('Approve failed');
    }
  };
  const reject = async (id: string) => {
    try {
      await leaveService.reject(id, 'Rejected by HR/Admin');
      toast.success('Leave rejected');
      load();
    } catch {
      toast.error('Reject failed');
    }
  };

  const pending = requests.filter((r) => r.status === 'Pending');

  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold text-[var(--heading)]">Leave management</h1>
      <p className="mb-6 text-sm text-[var(--text-muted)]">
        Admin and HR approve all employee leave requests here. Managers use Manager → Approvals for their team only.
      </p>

      <Card title={`Pending approvals (${pending.length})`} className="mb-6">
        <Table
          loading={loading}
          data={pending}
          emptyText="No pending leave requests."
          columns={[
            { key: 'first_name', header: 'Employee', render: (r) => `${r.first_name} ${r.last_name}` },
            { key: 'type_name', header: 'Type' },
            { key: 'start_date', header: 'Start' },
            { key: 'end_date', header: 'End' },
            { key: 'total_days', header: 'Days', render: (r) => String(r.total_days ?? r.duration_days ?? '') },
            { key: 'status', header: 'Status', render: (r) => <Badge status={String(r.status)} /> },
            {
              key: 'actions',
              header: 'Actions',
              render: (r) => (
                <div className="flex gap-2">
                  <Button onClick={() => approve(requestId(r))}>Approve</Button>
                  <Button variant="danger" onClick={() => reject(requestId(r))}>
                    Reject
                  </Button>
                </div>
              ),
            },
          ]}
        />
      </Card>

      <Card title="All leave requests" className="mb-6">
        <Table
          loading={loading}
          data={requests}
          columns={[
            { key: 'first_name', header: 'Employee', render: (r) => `${r.first_name} ${r.last_name}` },
            { key: 'type_name', header: 'Type' },
            { key: 'start_date', header: 'Start' },
            { key: 'status', header: 'Status', render: (r) => <Badge status={String(r.status)} /> },
          ]}
        />
      </Card>

      <Card title="Leave types">
        <Table
          data={types}
          columns={[
            { key: 'type_name', header: 'Type', render: (r) => String(r.type_name ?? r.name) },
            { key: 'max_days_per_year', header: 'Max days' },
            { key: 'is_paid', header: 'Paid', render: (r) => (r.is_paid ? 'Yes' : 'No') },
          ]}
        />
      </Card>
    </div>
  );
}
