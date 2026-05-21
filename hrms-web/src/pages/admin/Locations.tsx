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

export function Locations() {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ location_name: '', city: '', country: '' });

  const load = () => reportService.locations().then((r) => setRows(r.data.data as Record<string, unknown>[]));
  useEffect(() => { load(); }, []);

  const create = async () => {
    await api.post('/locations', form);
    toast.success('Location created');
    setOpen(false);
    load();
  };

  return (
    <div>
      <div className="mb-6 flex justify-between">
        <h1 className="text-2xl font-bold text-[var(--heading)]">Locations</h1>
        <Button onClick={() => setOpen(true)}>Add</Button>
      </div>
      <Card>
        <Table data={rows} columns={[
          { key: 'location_name', header: 'Name' },
          { key: 'city', header: 'City' },
          { key: 'country', header: 'Country' },
        ]} />
      </Card>
      <Modal open={open} onClose={() => setOpen(false)} title="New Location">
        <motion.div className="space-y-3">
          <Input label="Name" value={form.location_name} onChange={(e) => setForm({ ...form, location_name: e.target.value })} />
          <Input label="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          <Input label="Country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
          <Button onClick={create}>Save</Button>
        </motion.div>
      </Modal>
    </div>
  );
}
