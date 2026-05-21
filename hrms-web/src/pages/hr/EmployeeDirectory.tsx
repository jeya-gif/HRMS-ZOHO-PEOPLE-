import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Card } from '../../components/ui/Card';
import { Table } from '../../components/ui/Table';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { EmployeeForm } from '../../components/forms/EmployeeForm';
import { employeeService } from '../../services/employee.service';

export function EmployeeDirectory() {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const load = () => {
    setLoading(true);
    employeeService
      .list()
      .then((r) => setRows(r.data.data as Record<string, unknown>[]))
      .catch(() => toast.error('Failed to load employees'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <motion.div className="mb-6 flex justify-between">
        <motion.div>
          <h1 className="text-2xl font-bold text-[var(--heading)]">Employee Directory</h1>
          <p className="text-sm text-[var(--text-muted)]">Add and manage all employee records</p>
        </motion.div>
        <Button onClick={() => setOpen(true)}>+ Add employee</Button>
      </motion.div>
      <Card>
        <Table
          loading={loading}
          data={rows}
          emptyText="No employees yet. Click Add employee to create one."
          columns={[
            { key: 'employee_code', header: 'Code' },
            { key: 'first_name', header: 'First Name' },
            { key: 'last_name', header: 'Last Name' },
            { key: 'email', header: 'Email' },
            { key: 'department_name', header: 'Department' },
            { key: 'position_title', header: 'Position' },
            { key: 'status', header: 'Status' },
          ]}
        />
      </Card>
      <Modal open={open} onClose={() => setOpen(false)} title="Add new employee">
        <EmployeeForm
          onCancel={() => setOpen(false)}
          onSuccess={() => {
            toast.success('Employee saved successfully');
            setOpen(false);
            load();
          }}
        />
      </Modal>
    </motion.div>
  );
}
