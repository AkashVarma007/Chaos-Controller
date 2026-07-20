import { useMemo } from 'react';
import { useSimulationStore } from '@/core/state';

export function InsightsPanel() {
  const systemStatus = useSimulationStore((s) => s.systemStatus);
  const errorRate = useSimulationStore((s) => s.errorRatePercent);
  const rl = useSimulationStore((s) => s.rateLimitState);
  const auto = useSimulationStore((s) => s.autoscaling);
  const queueDepth = useSimulationStore((s) => s.queueDepth);

  const loadSheddingPct = useMemo(() => {
    const total = rl.droppedPerSec + Math.max(rl.tokens, 0);
    if (total <= 0) return 0;
    return Math.round((rl.droppedPerSec / (rl.droppedPerSec + rl.tokens)) * 100);
  }, [rl.droppedPerSec, rl.tokens]);

  return (
    <div className="space-y-2 text-sm">
      <div className="flex justify-between">
        <span className="text-slate-400">System</span>
        <span className={systemStatus === 'HEALTHY' ? 'text-emerald-400' : systemStatus === 'DEGRADED' ? 'text-amber-400' : 'text-rose-400'}>{systemStatus}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-slate-400">Autoscaling</span>
        <span className="text-slate-200">desired {auto.desired} → actual {auto.actual}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-slate-400">Load shedding</span>
        <span className="text-slate-200">{loadSheddingPct}% (dropped/s {Math.round(rl.droppedPerSec)})</span>
      </div>
      <div className="flex justify-between">
        <span className="text-slate-400">Error rate</span>
        <span className="text-slate-200">{errorRate.toFixed(1)}%</span>
      </div>
      <div className="flex justify-between">
        <span className="text-slate-400">Queue backlog</span>
        <span className="text-slate-200">{queueDepth}</span>
      </div>
    </div>
  );
}


