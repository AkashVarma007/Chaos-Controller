import { useMemo } from 'react';
import { useSimulationStore } from '@/core/state';
import { Card } from '@/components/ui/Card';
import { ChartWidget } from '@/components/common/ChartWidget';

export function AttackLiveStats() {
  const attacks = useSimulationStore((s) => s.activeAttacks);
  const selectedId = useSimulationStore((s) => s.selectedAttackId);
  const a = attacks.find((x) => x.id === selectedId) ?? attacks[0];
  const spark = useMemo(() => {
    if (!a) return [];
    return a.stats.series.slice(-60).map((p) => ({ time: p.time, v: p.allowed + p.dropped }));
  }, [a?.stats.series]);
  const peakText = a ? `${Math.round(a.stats.peak.rps)} @ ${new Date(a.stats.peak.at).toLocaleTimeString()}` : '—';

  return (
    <Card title="RED TEAM — Attack Live Stats">
      {a ? (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="text-xs">Req Sent</div>
            <div className="text-lg font-semibold">{Math.round(a.stats.sentTotal).toLocaleString()}</div>
          </div>
          <div>
            <div className="text-xs">Req/s (current)</div>
            <div className="text-lg font-semibold">{Math.round(a.stats.currentRps).toLocaleString()}</div>
          </div>
          <div>
            <div className="text-xs">Succeeded</div>
            <div className="text-lg font-semibold">{Math.round(a.stats.succeededTotal).toLocaleString()}</div>
          </div>
          <div>
            <div className="text-xs">Dropped</div>
            <div className="text-lg font-semibold">{Math.round(a.stats.droppedTotal).toLocaleString()}</div>
          </div>
          <div className="col-span-2">
            <div className="h-[100px]">
              <ChartWidget data={spark} xKey="time" yKey="v" color="#60a5fa" />
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Peak: {peakText}</div>
          </div>
        </div>
      ) : (
        <div className="text-sm text-slate-400">No active attack</div>
      )}
    </Card>
  );
}


