import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { authService } from '../../services/auth.service';
import { useAuthStore } from '../../store/authStore';

const DEMO_ACCOUNTS = [
  { role: 'Admin', email: 'admin@hrms.com', password: 'Admin@123' },
  { role: 'HR', email: 'hr@hrms.com', password: 'HR@123' },
  { role: 'Manager', email: 'manager@hrms.com', password: 'Manager@123' },
];

export function Login() {
  const [email, setEmail] = useState('admin@hrms.com');
  const [password, setPassword] = useState('Admin@123');
  const [loading, setLoading] = useState(false);
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const redirectByRole = (roles: string[]) => {
    const priority = ['Admin', 'HR', 'Manager', 'Employee'];
    const role = priority.find((r) => roles.includes(r)) || 'Employee';
    if (role === 'Admin') navigate('/admin');
    else if (role === 'HR') navigate('/hr');
    else if (role === 'Manager') navigate('/manager');
    else navigate('/employee');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authService.login(email, password);
      setAuth(data.data.token, data.data.user);
      toast.success('Welcome back!');
      redirectByRole(data.data.user.roles);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (acc: (typeof DEMO_ACCOUNTS)[0]) => {
    setEmail(acc.email);
    setPassword(acc.password);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-slate-100 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-xl"
      >
        <div className="mb-6 text-center">
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--primary)] text-2xl font-bold text-white"
          >
            H
          </motion.div>
          <h1 className="text-2xl font-bold text-[var(--heading)]">HRMS Login</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">Sign in to your account</p>
        </div>

        <div className="mb-6 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3">
          <p className="mb-2 text-xs font-semibold uppercase text-[var(--text-muted)]">Demo accounts</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.role}
                type="button"
                onClick={() => fillDemo(acc)}
                className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-left text-xs hover:border-[var(--primary)]"
              >
                <span className="font-semibold text-[var(--heading)]">{acc.role}</span>
                <br />
                <span className="text-[var(--text-muted)]">{acc.email}</span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-[10px] text-[var(--text-muted)]">
            Click a role, then Sign In. Run <code className="rounded bg-slate-200 px-1">npm run seed:demo</code> in hrms-api if accounts are missing.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button type="submit" loading={loading} className="w-full">
            Sign In
          </Button>
        </form>
      </motion.div>
    </div>
  );
}
