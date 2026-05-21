import { useEffect, useState } from 'react';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import toast from 'react-hot-toast';
import { reportService } from '../../services/report.service';
import { employeeService } from '../../services/employee.service';

export type EmployeeFormData = {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  employee_code: string;
  phone: string;
  hire_date: string;
  employment_type: string;
  role_name: string;
  department_id: string;
  location_id: string;
  job_position_id: string;
  manager_id: string;
  address_line1: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
};

const initial: EmployeeFormData = {
  email: '',
  password: '',
  first_name: '',
  last_name: '',
  employee_code: '',
  phone: '',
  hire_date: new Date().toISOString().split('T')[0],
  employment_type: 'FullTime',
  role_name: 'Employee',
  department_id: '',
  location_id: '',
  job_position_id: '',
  manager_id: '',
  address_line1: '',
  city: '',
  state: '',
  country: 'India',
  pincode: '',
};

type Props = {
  onSuccess?: () => void;
  onCancel?: () => void;
};

export function EmployeeForm({ onSuccess, onCancel }: Props) {
  const [form, setForm] = useState<EmployeeFormData>(initial);
  const [loading, setLoading] = useState(false);
  const [metaLoading, setMetaLoading] = useState(true);
  const [departments, setDepartments] = useState<{ value: string; label: string }[]>([]);
  const [locations, setLocations] = useState<{ value: string; label: string }[]>([]);
  const [positions, setPositions] = useState<{ value: string; label: string }[]>([]);
  const [managers, setManagers] = useState<{ value: string; label: string }[]>([]);

  useEffect(() => {
    Promise.all([
      reportService.departments(),
      reportService.locations(),
      reportService.jobPositions(),
      employeeService.list(),
    ])
      .then(([d, l, p, emps]) => {
        const deptRows = d.data.data as Record<string, unknown>[];
        const locRows = l.data.data as Record<string, unknown>[];
        const posRows = p.data.data as Record<string, unknown>[];
        const empRows = emps.data.data as Record<string, unknown>[];

        setDepartments([
          { value: '', label: '— Select department —' },
          ...deptRows.map((x) => ({
            value: String(x.department_id),
            label: String(x.department_name || x.name),
          })),
        ]);
        setLocations([
          { value: '', label: '— Select location —' },
          ...locRows.map((x) => ({
            value: String(x.location_id),
            label: String(x.location_name || x.name),
          })),
        ]);
        setPositions([
          { value: '', label: '— Select position —' },
          ...posRows.map((x) => ({
            value: String(x.job_position_id),
            label: String(x.position_title || x.title),
          })),
        ]);
        setManagers([
          { value: '', label: '— No manager —' },
          ...empRows.map((x) => ({
            value: String(x.employee_id),
            label: `${x.first_name} ${x.last_name} (${x.employee_code || x.emp_code})`,
          })),
        ]);
      })
      .finally(() => setMetaLoading(false));
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload: Record<string, unknown> = {
        ...form,
        department_id: form.department_id ? Number(form.department_id) : null,
        location_id: form.location_id ? Number(form.location_id) : null,
        job_position_id: form.job_position_id ? Number(form.job_position_id) : null,
        manager_id: form.manager_id || null,
      };
      await employeeService.create(payload);
      onSuccess?.();
      setForm({ ...initial, hire_date: new Date().toISOString().split('T')[0] });
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || 'Failed to save employee');
    } finally {
      setLoading(false);
    }
  };

  if (metaLoading) {
    return <p className="text-sm text-[var(--text-muted)]">Loading form options…</p>;
  }

  return (
    <form onSubmit={submit} className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
      <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">Account</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <Input label="Work email *" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <Input label="Temporary password *" type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
      </div>

      <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">Personal</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <Input label="First name *" required value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} />
        <Input label="Last name *" required value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} />
        <Input label="Employee code *" required placeholder="EMP-001" value={form.employee_code} onChange={(e) => setForm({ ...form, employee_code: e.target.value })} />
        <Input label="Phone" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <Input label="Date of joining *" type="date" required value={form.hire_date} onChange={(e) => setForm({ ...form, hire_date: e.target.value })} />
        <Select
          label="Employment type"
          value={form.employment_type}
          onChange={(e) => setForm({ ...form, employment_type: e.target.value })}
          options={[
            { value: 'FullTime', label: 'Full Time' },
            { value: 'Contract', label: 'Contract' },
            { value: 'Intern', label: 'Intern' },
          ]}
        />
      </div>

      <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">Organization</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <Select label="Department" value={form.department_id} onChange={(e) => setForm({ ...form, department_id: e.target.value })} options={departments} />
        <Select label="Location" value={form.location_id} onChange={(e) => setForm({ ...form, location_id: e.target.value })} options={locations} />
        <Select label="Job position" value={form.job_position_id} onChange={(e) => setForm({ ...form, job_position_id: e.target.value })} options={positions} />
        <Select label="Reporting manager" value={form.manager_id} onChange={(e) => setForm({ ...form, manager_id: e.target.value })} options={managers} />
        <Select
          label="System role *"
          value={form.role_name}
          onChange={(e) => setForm({ ...form, role_name: e.target.value })}
          options={[
            { value: 'Employee', label: 'Employee' },
            { value: 'Manager', label: 'Manager' },
            { value: 'HR', label: 'HR' },
          ]}
        />
      </div>

      <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">Address (optional)</p>
      <Input label="Address line" value={form.address_line1} onChange={(e) => setForm({ ...form, address_line1: e.target.value })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Input label="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
        <Input label="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
        <Input label="Country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
        <Input label="PIN / ZIP" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} />
      </div>

      <div className="flex gap-3 border-t border-[var(--border)] pt-4">
        <Button type="submit" loading={loading} className="flex-1">
          Save employee
        </Button>
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
