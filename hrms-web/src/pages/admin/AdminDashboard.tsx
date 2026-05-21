import { HRCentral } from '../hr/HRCentral';

export function AdminDashboard() {
  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold text-[var(--heading)]">Admin Dashboard</h1>
      <p className="mb-6 text-sm text-[var(--text-muted)]">System overview and HR analytics</p>
      <HRCentral />
    </div>
  );
}
