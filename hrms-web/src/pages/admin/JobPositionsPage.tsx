import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Card } from '../../components/ui/Card';
import { Table } from '../../components/ui/Table';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { api } from '../../services/api';
import { reportService } from '../../services/report.service';

export function JobPositionsPage() {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');

  const load = () => reportService.jobPositions().then((r) => setRows(r.data.data as Record<string, unknown>[]));
  useEffect(() => { load(); }, []);

  const create = async () => {
    await api.post('/jobpositions', { position_title: title });
    toast.success('Position created');
    setOpen(false);
    load();
  };

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-[var(--heading)]">Job Positions</h1>
      <Button className="mb-4" onClick={() => setOpen(true)}>Add Position</Button>
      <Card>
        <Table data={rows} columns={[
          { key: 'position_title', header: 'Title' },
          { key: 'department_name', header: 'Department' },
        ]} />
      </Card>
      <Modal open={open} onClose={() => setOpen(false)} title="New Position">
        <div className="space-y-3">
          <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Button onClick={create}>Save</Button>
        </div>
      </Modal>
    </div>
  );
}
