import { useMemo, useState } from 'react';
import { useSimulationStore } from '@/core/state';
import { Card } from '@/components/ui/Card';

type Severity = 'low' | 'medium' | 'high';

function classify(action: string, outcome: string): Severity {
  const a = `${action} ${outcome}`.toLowerCase();
  if (a.includes('abort') || a.includes('kill') || a.includes('region') || a.includes('failover')) return 'high';
  if (a.includes('pause') || a.includes('resume') || a.includes('replay') || a.includes('snapshot')) return 'medium';
  return 'low';
}

export function BlueAIEventNarrator() {
  const audit = useSimulationStore((s) => s.auditLog);
  const [q, setQ] = useState('');
  const [sev, setSev] = useState<Severity | 'all'>('all');

  const items = useMemo(() => {
    return audit
      .map((e) => ({ ...e, severity: classify(e.action, e.outcome) as Severity }))
      .filter((e) => (sev === 'all' || e.severity === sev) && (!q || JSON.stringify(e).toLowerCase().includes(q.toLowerCase())));
  }, [audit, q, sev]);

  return (
    <Card title="BLUE-AI — Event Narrator">
      <div className="flex items-center gap-2 text-xs mb-2">
        <input className="bg-bg/60 border border-white/10 rounded px-2 py-1 flex-1" placeholder="filter text" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="bg-bg/60 border border-white/10 rounded px-2 py-1" value={sev} onChange={(e) => setSev(e.target.value as any)}>
          <option value="all">all</option>
          <option value="low">low</option>
          <option value="medium">medium</option>
          <option value="high">high</option>
        </select>
      </div>
      <ul className="space-y-1 max-h-48 overflow-auto pr-1">
        {items.map((e) => (
          <li key={e.id} className="text-xs">
            <span className={e.severity === 'high' ? 'text-rose-400' : e.severity === 'medium' ? 'text-amber-400' : 'text-slate-300'}>
              [{e.severity}] {new Date(e.at).toLocaleTimeString()} — {e.action} — {e.outcome}
            </span>
            <details className="mt-1">
              <summary className="cursor-pointer text-slate-400">details</summary>
              <div className="text-slate-300 mt-1">
                <div className="font-mono text-[11px]">params: {JSON.stringify(e.params)}</div>
                <div className="flex gap-2 mt-1">
                  <a className="underline text-sky-400 cursor-pointer" onClick={() => document.querySelector('[data-panel="metrics"]')?.scrollIntoView({ behavior: 'smooth' })}>open metrics</a>
                  <a className="underline text-sky-400 cursor-pointer" onClick={() => document.querySelector('[data-panel="logs"]')?.scrollIntoView({ behavior: 'smooth' })}>open logs</a>
                  <a className="underline text-sky-400 cursor-pointer" onClick={() => document.querySelector('[data-panel="traces"]')?.scrollIntoView({ behavior: 'smooth' })}>open traces</a>
                </div>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </Card>
  );
}


