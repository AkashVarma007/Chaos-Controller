import { memo } from 'react';

export const AttackMetrics = memo(function AttackMetrics(props: { sent: number; succeeded: number; dropped: number; active: boolean }) {
  const { sent, succeeded, dropped, active } = props;
  return (
    <div className="grid grid-cols-3 gap-3">
      <MetricCard label="Requests Sent" value={sent.toLocaleString()} />
      <MetricCard label="Succeeded" value={succeeded.toLocaleString()} />
      <MetricCard label="Dropped" value={dropped.toLocaleString()} emphasize />
      <div className="col-span-3 text-xs text-slate-400">{active ? 'Attack active' : 'Idle'}</div>
    </div>
  );
});

function MetricCard(props: { label: string; value: string; emphasize?: boolean }) {
  return (
    <div className={`rounded border px-3 py-2 ${props.emphasize ? 'border-red-500/40 bg-red-500/5' : 'border-white/10 bg-white/5'}`}>
      <div className="text-[11px] uppercase tracking-wide text-slate-400">{props.label}</div>
      <div className="text-sm font-semibold">{props.value}</div>
    </div>
  );
}


