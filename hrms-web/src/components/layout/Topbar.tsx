import { motion } from 'framer-motion';
import { Menu, Bell, LogOut, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useUiStore } from '../../store/uiStore';

export function Topbar() {
  const { user, logout, primaryRole } = useAuthStore();
  const { toggleSidebar, sidebarOpen } = useUiStore();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header
      className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-6 transition-[margin-left]"
      style={{ marginLeft: sidebarOpen ? 'var(--sidebar-width)' : '72px' }}
    >
      <button
        onClick={toggleSidebar}
        className="rounded-lg p-2 hover:bg-[var(--surface-hover)]"
        aria-label="Toggle sidebar"
      >
        <Menu size={20} />
      </button>
      <motion.div className="flex items-center gap-4">
        <button className="rounded-lg p-2 hover:bg-[var(--surface-hover)]">
          <Bell size={18} />
        </button>
        <motion.div className="relative">
          <button
            onClick={() => setOpen(!open)}
            className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-[var(--surface-hover)]"
          >
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--primary)] text-xs font-semibold text-white"
            >
              {user?.first_name?.[0]}
              {user?.last_name?.[0]}
            </motion.div>
            <div className="hidden text-left sm:block">
              <p className="text-sm font-medium text-[var(--heading)]">
                {user?.first_name} {user?.last_name}
              </p>
              <p className="text-xs text-[var(--text-muted)]">{primaryRole()}</p>
            </div>
            <ChevronDown size={16} />
          </button>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute right-0 mt-2 w-48 rounded-lg border border-[var(--border)] bg-[var(--surface)] py-1 shadow-lg"
            >
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-2 px-4 py-2 text-sm hover:bg-[var(--surface-hover)]"
              >
                <LogOut size={16} /> Logout
              </button>
            </motion.div>
          )}
        </motion.div>
      </motion.div>
    </header>
  );
}
