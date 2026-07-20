import { useMemo, useState } from 'react';
import { useSimulationStore } from '@/core/state';
import { Card } from '@/components/ui/Card';

export function TracingLogsQuickLook() {
  const spans = useSimulationStore((s) => s.tracingSpans).slice(-20);
  const addLog = useSimulationStore((s) => s.addLog);
  const [q, setQ] = useState('');

  const filtered = useMemo(() => {
    const k = q.toLowerCase();
    return spans.filter((s) => !k || s.id.toLowerCase().includes(k) || s.service.toLowerCase().includes(k));
  }, [spans, q]);

  return (
    <Card title="BLUE TEAM — Tracing & Logs">
      <div className="flex items-center gap-2 text-xs mb-2">
        <input className="bg-bg/60 border border-white/10 rounded px-2 py-1 flex-1" placeholder="search trace id or service" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="max-h-40 overflow-auto">
        <table className="w-full text-xs" data-panel="traces">
          <thead className="text-slate-400">
            <tr>
              <th className="text-left p-1">Trace ID</th>
              <th className="text-left p-1">Service</th>
              <th className="text-left p-1">Latency</th>
              <th className="text-left p-1">Error</th>
              <th className="text-left p-1">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((t) => (
              <tr key={t.id}>
                <td className="p-1 font-mono">{t.id}</td>
                <td className="p-1">{t.service}</td>
                <td className="p-1">{t.durationMs} ms</td>
                <td className="p-1">{t.error ? 'yes' : 'no'}</td>
                <td className="p-1">
                  <button className="underline text-sky-400" onClick={() => addLog(`Open trace ${t.id}`)}>Open trace</button>
                  <span className="mx-1 text-slate-600">|</span>
                  <button className="underline text-sky-400" onClick={() => addLog(`Show logs for ${t.id}`)} data-panel="logs">Open logs</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}


