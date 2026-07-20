import { useSimulationStore } from '@/core/state';

export function BulkheadPanel() {
  const pools = useSimulationStore((s) => s.bulkheads);
  return (
    <ul className="space-y-1 text-xs">
      {pools.map((p) => {
        const pct = Math.round((p.used / p.capacity) * 100);
        return (
          <li key={p.name} className="flex items-center gap-2">
            <span className="font-mono w-20">{p.name}</span>
            <div className="flex-1 h-2 bg-slate-800 rounded overflow-hidden">
              <div className={pct > 80 ? 'h-full bg-rose-500' : 'h-full bg-emerald-500'} style={{ width: `${pct}%` }} />
            </div>
            <span>{pct}%</span>
          </li>
        );
      })}
    </ul>
  );
}


