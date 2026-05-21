import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Table } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { timesheetService } from '../../services/timesheet.service';

export function TimesheetSubmit() {
  const [sheets, setSheets] = useState<Record<string, unknown>[]>([]);
  const [week, setWeek] = useState({ week_start: '', week_end: '' });
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [entry, setEntry] = useState({ entry_date: '', hours_worked: '8', project_name: '', description: '' });

  const load = () => timesheetService.my().then((r) => setSheets(r.data.data as Record<string, unknown>[]));
  useEffect(() => { load(); }, []);

  const createSheet = async () => {
    await timesheetService.create(week);
    toast.success('Timesheet created');
    load();
  };

  const addEntry = async () => {
    if (!selectedId) return;
    await timesheetService.addEntry(selectedId, { ...entry, hours_worked: Number(entry.hours_worked) });
    toast.success('Entry added');
    setEntry({ entry_date: '', hours_worked: '8', project_name: '', description: '' });
  };

  const submit = async (id: number) => {
    await timesheetService.submit(id);
    toast.success('Submitted for approval');
    load();
  };

  return (
    <motion.div>
      <h1 className="mb-6 text-2xl font-bold text-[var(--heading)]">Timesheets</h1>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Create Weekly Timesheet">
          <div className="space-y-3">
            <Input label="Week Start" type="date" value={week.week_start} onChange={(e) => setWeek({ ...week, week_start: e.target.value })} />
            <Input label="Week End" type="date" value={week.week_end} onChange={(e) => setWeek({ ...week, week_end: e.target.value })} />
            <Button onClick={createSheet}>Create</Button>
          </div>
        </Card>
        <Card title="Add Entry">
          <motion.div className="space-y-3">
            <Input label="Timesheet ID" value={selectedId ?? ''} onChange={(e) => setSelectedId(Number(e.target.value))} />
            <Input label="Date" type="date" value={entry.entry_date} onChange={(e) => setEntry({ ...entry, entry_date: e.target.value })} />
            <Input label="Hours" type="number" value={entry.hours_worked} onChange={(e) => setEntry({ ...entry, hours_worked: e.target.value })} />
            <Input label="Project" value={entry.project_name} onChange={(e) => setEntry({ ...entry, project_name: e.target.value })} />
            <Button onClick={addEntry}>Add Entry</Button>
          </motion.div>
        </Card>
      </div>
      <Card title="My Timesheets" className="mt-6">
        <Table
          data={sheets}
          columns={[
            { key: 'timesheet_id', header: 'ID' },
            { key: 'week_start', header: 'Week Start' },
            { key: 'total_hours', header: 'Hours' },
            { key: 'status', header: 'Status', render: (r) => <Badge status={String(r.status)} /> },
            {
              key: 'actions',
              header: 'Actions',
              render: (r) =>
                r.status === 'Draft' ? (
                  <Button variant="secondary" onClick={() => submit(Number(r.timesheet_id))}>
                    Submit
                  </Button>
                ) : null,
            },
          ]}
        />
      </Card>
    </motion.div>
  );
}
