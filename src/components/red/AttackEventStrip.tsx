import { useSimulationStore } from '@/core/state';
import { Card } from '@/components/ui/Card';

export function AttackEventStrip() {
  const events = useSimulationStore((s) => s.attackEvents).slice(0, 30);
  const selectAttack = useSimulationStore((s) => s.selectAttack);
  const min = events.reduce((m, e) => Math.min(m, e.at), events[0]?.at ?? Date.now());
  const max = events.reduce((m, e) => Math.max(m, e.at), min + 1);
  const span = Math.max(1, max - min);

  return (
    <Card title="RED TEAM — Attack Timeline">
      <div className="relative h-10 bg-white/5 rounded">
        {events.map((e) => {
          const leftPct = ((e.at - min) / span) * 100;
          const color = e.kind === 'start' ? 'bg-emerald-500' : e.kind === 'abort' ? 'bg-rose-500' : e.kind === 'complete' ? 'bg-sky-500' : 'bg-amber-400';
          return (
            <div key={e.id} className={`absolute top-0 h-full w-1 ${color} cursor-pointer`} style={{ left: `${leftPct}%` }} title={e.label} onClick={() => e.attackId ? selectAttack(e.attackId) : null} />
          );
        })}
      </div>
      <div className="mt-2 text-[11px] text-slate-500">Click a marker to view attack</div>
    </Card>
  );
}


