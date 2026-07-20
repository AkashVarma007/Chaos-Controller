import { useSimulationStore } from '@/core/state';
import { MetricWidget } from '@/components/common/MetricWidget';

export function CostMeter() {
  const cost = useSimulationStore((s) => s.estimatedHourlyCost);
  return <MetricWidget value={cost} format={(v) => `$${v.toFixed(2)}/h`} />;
}


