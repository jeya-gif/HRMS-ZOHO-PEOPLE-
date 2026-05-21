import type { ButtonHTMLAttributes } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  loading?: boolean;
};

const variants = {
  primary: 'bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)]',
  secondary: 'bg-[var(--surface)] border border-[var(--border)] text-[var(--heading)] hover:bg-[var(--surface-hover)]',
  danger: 'bg-[var(--danger)] text-white hover:opacity-90',
  ghost: 'bg-transparent text-[var(--text)] hover:bg-[var(--surface-hover)]',
};

export function Button({ variant = 'primary', loading, className = '', children, disabled, ...props }: Props) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 ${variants[variant]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
      )}
      {children}
    </button>
  );
}
