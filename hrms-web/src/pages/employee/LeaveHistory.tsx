import { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Table } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { leaveService } from '../../services/leave.service';
import { formatDate } from '../../utils/dateUtils';

export function LeaveHistory() {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    leaveService.myRequests().then((r) => setRows(r.data.data as Record<string, unknown>[])).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-[var(--heading)]">Leave History</h1>
      <Card>
        <Table
          loading={loading}
          data={rows}
          columns={[
            { key: 'type_name', header: 'Type' },
            { key: 'start_date', header: 'From', render: (r) => formatDate(String(r.start_date)) },
            { key: 'end_date', header: 'To', render: (r) => formatDate(String(r.end_date)) },
            { key: 'total_days', header: 'Days' },
            { key: 'status', header: 'Status', render: (r) => <Badge status={String(r.status)} /> },
          ]}
        />
      </Card>
    </div>
  );
}
