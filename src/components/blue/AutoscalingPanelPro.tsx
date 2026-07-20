import { useSimulationStore } from '@/core/state';
import { Card } from '@/components/ui/Card';
import { AutoscalingHistoryCard } from '@/components/blue/charts/AutoscalingHistoryCard';
import { Button } from '@/components/ui/Button';

export function AutoscalingPanelPro() {
  const auto = useSimulationStore((s) => s.autoscaling);
  const events = useSimulationStore((s) => s.scaleEvents);
  const setTarget = useSimulationStore((s) => s.setAutoscalingTargetQueue);
  const up = useSimulationStore((s) => s.forceScaleUp);
  const down = useSimulationStore((s) => s.forceScaleDown);

  const pending = Math.max(0, auto.desired - auto.actual);

  return (
    <Card title="BLUE TEAM — Autoscaling">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div>
          <div className="text-sm mb-2">Desired / Actual / Pending</div>
          <div className="text-lg font-semibold">{auto.desired} / {auto.actual} / {pending}</div>
          <div className="mt-2 text-xs text-slate-400">Indicators</div>
          <ul className="max-h-24 overflow-auto pr-1 text-xs">
            {events.slice(0, 8).map((e, i) => (
              <li key={i}><span className={e.direction === 'up' ? 'text-emerald-400' : 'text-amber-400'}>{e.direction}</span> at {new Date(e.at).toLocaleTimeString()} — {e.reason}</li>
            ))}
          </ul>
          <div className="mt-2 text-sm">Controls</div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-400">Target queue</label>
            <input className="bg-bg/60 border border-white/10 rounded px-2 py-1 text-sm w-20" type="number" value={auto.targetQueueDepth} onChange={(e) => setTarget(Number(e.target.value))} />
            <Button variant="secondary" onClick={down}>Force Down</Button>
            <Button onClick={up}>Force Up</Button>
          </div>
        </div>
        <div>
          <AutoscalingHistoryCard />
        </div>
      </div>
    </Card>
  );
}


