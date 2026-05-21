import { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Table } from '../../components/ui/Table';
import { reportService } from '../../services/report.service';
import { formatDateTime } from '../../utils/dateUtils';

export function AuditLogs() {
  const [logs, setLogs] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reportService.auditLogs(100).then((r) => {
      setLogs(r.data.data as Record<string, unknown>[]);
      setLoading(false);
    });
  }, []);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-[var(--heading)]">Audit Logs</h1>
      <Card>
        <Table
          loading={loading}
          data={logs}
          columns={[
            { key: 'action', header: 'Action' },
            { key: 'entity_type', header: 'Entity' },
            { key: 'entity_id', header: 'ID' },
            { key: 'first_name', header: 'User', render: (r) => `${r.first_name || ''} ${r.last_name || ''}`.trim() || '-' },
            { key: 'created_at', header: 'When', render: (r) => formatDateTime(String(r.created_at)) },
          ]}
        />
      </Card>
    </div>
  );
}
