import { clsx } from 'clsx';

type BadgeProps = {
  label: string;
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'muted';
};

export function Badge({ label, variant = 'muted' }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded px-2 py-0.5 text-xs font-medium border',
        variant === 'success' && 'bg-emerald-900/40 text-emerald-300 border-emerald-700/60',
        variant === 'warning' && 'bg-amber-900/40 text-amber-300 border-amber-700/60',
        variant === 'danger' && 'bg-rose-900/40 text-rose-300 border-rose-700/60',
        variant === 'info' && 'bg-sky-900/40 text-sky-300 border-sky-700/60',
        variant === 'muted' && 'bg-slate-800/60 text-slate-300 border-slate-700/60'
      )}
    >
      {label}
    </span>
  );
}


