import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Card } from '../../components/ui/Card';
import { Table } from '../../components/ui/Table';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { api } from '../../services/api';
import { reportService } from '../../services/report.service';

export function Departments() {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');

  const load = () => reportService.departments().then((r) => setRows(r.data.data as Record<string, unknown>[]));
  useEffect(() => { load(); }, []);

  const create = async () => {
    await api.post('/departments', { department_name: name, description: desc });
    toast.success('Department created');
    setOpen(false);
    load();
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <motion.div className="mb-6 flex justify-between">
        <h1 className="text-2xl font-bold text-[var(--heading)]">Departments</h1>
        <Button onClick={() => setOpen(true)}>Add</Button>
      </motion.div>
      <Card>
        <Table data={rows} columns={[{ key: 'department_name', header: 'Name' }, { key: 'description', header: 'Description' }]} />
      </Card>
      <Modal open={open} onClose={() => setOpen(false)} title="New Department">
        <div className="space-y-3">
          <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} />
          <Input label="Description" value={desc} onChange={(e) => setDesc(e.target.value)} />
          <Button onClick={create}>Save</Button>
        </div>
      </Modal>
    </motion.div>
  );
}
