import { useMemo, useState } from 'react';
import { useSimulationStore } from '@/core/state';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ChartWidget } from '@/components/common/ChartWidget';

export function CircuitBreakerPanelPro() {
  const state = useSimulationStore((s) => s.circuitBreaker);
  const errHist = useSimulationStore((s) => s.errorRateHistory);
  const [threshold, setThreshold] = useState(5);
  const reset = useSimulationStore((s) => s.tripCircuitBreaker);

  const data = useMemo(() => errHist.slice(-60).map((p) => ({ time: p.time, v: p.errorRate })), [errHist]);
  const color = state === 'CLOSED' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-400/20' : state === 'HALF_OPEN' ? 'bg-amber-500/20 text-amber-400 border-amber-400/20' : 'bg-rose-500/20 text-rose-400 border-rose-400/20';

  return (
    <Card title="BLUE TEAM — Circuit Breaker">
      <div className="flex items-center justify-between">
        <div className={`px-2 py-0.5 rounded text-xs border ${color}`}>{state}</div>
        <div className="flex items-center gap-2 text-xs">
          <span>Trip threshold</span>
          <input className="w-16 bg-bg/60 border border-white/10 rounded px-2 py-1" type="number" value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} />
        </div>
      </div>
      <div className="mt-2 h-[120px]">
        <ChartWidget data={data} xKey="time" yKey="v" color="#f97316" />
      </div>
      <div className="mt-2 text-[11px] text-slate-500">Threshold line {threshold}% (visual)</div>
      <div className="mt-2 flex gap-2">
        <Button variant="secondary" onClick={() => reset('HALF_OPEN')}>Simulate half-open probe</Button>
        <Button variant="secondary" onClick={() => reset('CLOSED')}>Reset</Button>
        <Button variant="danger" onClick={() => reset('OPEN')}>Trip Now</Button>
      </div>
    </Card>
  );
}


