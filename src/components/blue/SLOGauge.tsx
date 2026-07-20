import { useSimulationStore } from '@/core/state';
import { MetricWidget } from '@/components/common/MetricWidget';

export function SLOGauge() {
  const errorBudgetRemaining = useSimulationStore((s) => s.errorBudgetRemaining);
  const sloTargets = useSimulationStore((s) => s.sloTargets);
  return (
    <div className="space-y-2">
      <MetricWidget value={errorBudgetRemaining} format={(v) => `${Math.round(v)}% budget`} />
      <div className="text-xs text-slate-400">SLO: {sloTargets.availabilityPercent}%</div>
    </div>
  );
}


