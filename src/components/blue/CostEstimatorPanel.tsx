import { useMemo, useState } from 'react';
import { useSimulationStore } from '@/core/state';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export function CostEstimatorPanel() {
  const costH = useSimulationStore((s) => s.estimatedHourlyCost);
  const baseline = useSimulationStore((s) => s.baselineEstimatedHourlyCost ?? costH);
  const auto = useSimulationStore((s) => s.autoscaling);
  const rl = useSimulationStore((s) => s.rateLimitHistory);
  const [visible, setVisible] = useState(true);
  const compute = useMemo(() => 1.8 * auto.actual, [auto.actual]);
  const network = useMemo(() => {
    const last = rl.length ? rl[rl.length - 1] : undefined;
    return Math.max(0, last?.allowed ?? 0) * 0.01;
  }, [rl]);
  const db = 3; // simple constant
  const daily = costH * 24;
  const delta = costH - baseline;
  if (!visible) return (
    <Card title="BLUE TEAM — Cost">
      <Button variant="secondary" onClick={() => setVisible(true)}>Show cost</Button>
    </Card>
  );
  return (
    <Card title="BLUE TEAM — Cost Estimator">
      <div className="grid grid-cols-2 gap-2 text-sm">
        <div className="flex justify-between"><span className="text-slate-400">$/h</span><span>${costH.toFixed(2)}</span></div>
        <div className="flex justify-between"><span className="text-slate-400">Projected daily</span><span>${daily.toFixed(2)}</span></div>
        <div className={`flex justify-between ${delta>=0?'text-amber-400':'text-emerald-400'}`}><span>Delta vs baseline</span><span>${delta.toFixed(2)}/h</span></div>
      </div>
      <div className="mt-2 text-xs text-slate-400">Breakdown (approx)</div>
      <ul className="text-xs">
        <li>Compute: ${compute.toFixed(2)}/h</li>
        <li>DB: ${db.toFixed(2)}/h</li>
        <li>Network: ${network.toFixed(2)}/h</li>
      </ul>
      <div className="mt-2">
        <Button variant="secondary" onClick={() => setVisible(false)}>Hide cost</Button>
      </div>
    </Card>
  );
}


