import { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Table } from '../../components/ui/Table';
import { reportService } from '../../services/report.service';
import { formatDate } from '../../utils/dateUtils';

export function EmployeeDocuments() {
  const [docs, setDocs] = useState<Record<string, unknown>[]>([]);

  useEffect(() => {
    reportService.documentsMy().then((r) => setDocs(r.data.data as Record<string, unknown>[]));
  }, []);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-[var(--heading)]">My Documents</h1>
      <Card>
        <Table
          data={docs}
          columns={[
            { key: 'document_name', header: 'Name' },
            { key: 'document_type', header: 'Type' },
            { key: 'uploaded_at', header: 'Uploaded', render: (r) => formatDate(String(r.uploaded_at)) },
            {
              key: 'file_url',
              header: 'File',
              render: (r) => (
                <a href={String(r.file_url)} target="_blank" rel="noreferrer" className="text-[var(--primary)]">
                  View
                </a>
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
}
