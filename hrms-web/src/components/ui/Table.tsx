import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

type Column<T> = { key: string; header: string; render?: (row: T) => ReactNode };

type Props<T> = {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  emptyText?: string;
};

export function Table<T extends Record<string, unknown>>({
  columns,
  data,
  loading,
  emptyText = 'No records found',
}: Props<T>) {
  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-2"
      >
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-10 animate-pulse rounded bg-[var(--surface-hover)]" />
        ))}
      </motion.div>
    );
  }

  if (!data.length) {
    return <p className="py-8 text-center text-sm text-[var(--text-muted)]">{emptyText}</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--border)] text-[var(--text-muted)]">
            {columns.map((c) => (
              <th key={c.key} className="px-3 py-2 font-medium">
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr
              key={i}
              className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-hover)]"
            >
              {columns.map((c) => (
                <td key={c.key} className="px-3 py-3 text-[var(--text)]">
                  {c.render ? c.render(row) : String(row[c.key] ?? '')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
