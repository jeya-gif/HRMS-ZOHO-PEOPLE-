import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { leaveService } from '../../services/leave.service';

type LeaveTypeOption = { leave_type_id: number | string; type_name: string };

type Props = { onSuccess?: () => void };

export function LeaveForm({ onSuccess }: Props) {
  const [types, setTypes] = useState<LeaveTypeOption[]>([]);
  const [form, setForm] = useState({ leave_type_id: '', start_date: '', end_date: '', reason: '' });
  const [loading, setLoading] = useState(false);
  const [typesLoading, setTypesLoading] = useState(true);

  useEffect(() => {
    leaveService
      .types()
      .then((r) => {
        const data = (r.data.data || []) as Record<string, unknown>[];
        setTypes(
          data.map((t) => ({
            leave_type_id: String(t.leave_type_id ?? t.type_id ?? ''),
            type_name: String(t.type_name ?? t.name ?? 'Leave'),
          }))
        );
      })
      .catch(() => toast.error('Could not load leave types'))
      .finally(() => setTypesLoading(false));
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.leave_type_id) {
      toast.error('Please select a leave type');
      return;
    }
    setLoading(true);
    try {
      await leaveService.request({
        leave_type_id: form.leave_type_id,
        start_date: form.start_date,
        end_date: form.end_date,
        reason: form.reason,
      });
      toast.success('Leave request submitted');
      onSuccess?.();
      setForm({ leave_type_id: '', start_date: '', end_date: '', reason: '' });
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || 'Failed to submit leave request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      {typesLoading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading leave types…</p>
      ) : types.length === 0 ? (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          No leave types configured. Ask HR/Admin to run seed or add types under Leave Management.
        </p>
      ) : (
        <Select
          label="Leave type *"
          value={form.leave_type_id}
          onChange={(e) => setForm({ ...form, leave_type_id: e.target.value })}
          options={[
            { value: '', label: '— Select leave type —' },
            ...types.map((t) => ({
              value: String(t.leave_type_id),
              label: t.type_name,
            })),
          ]}
        />
      )}
      <Input
        label="Start date *"
        type="date"
        required
        value={form.start_date}
        onChange={(e) => setForm({ ...form, start_date: e.target.value })}
      />
      <Input
        label="End date *"
        type="date"
        required
        value={form.end_date}
        onChange={(e) => setForm({ ...form, end_date: e.target.value })}
      />
      <Input
        label="Reason"
        value={form.reason}
        onChange={(e) => setForm({ ...form, reason: e.target.value })}
        placeholder="Brief reason for leave"
      />
      <Button type="submit" loading={loading} disabled={!types.length}>
        Submit request
      </Button>
    </form>
  );
}
