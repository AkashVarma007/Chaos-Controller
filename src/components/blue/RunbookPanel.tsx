import { useMemo, useState } from 'react';
import { useSimulationStore } from '@/core/state';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

type Step = { id: string; text: string; done: boolean };

export function RunbookPanel() {
  const q = useSimulationStore((s) => s.queueDepth);
  const rl = useSimulationStore((s) => s.rateLimitHistory);
  const err = useSimulationStore((s) => s.errorRatePercent);
  const inc = useSimulationStore((s) => s.increaseConsumerConcurrency);
  const setTarget = useSimulationStore((s) => s.setAutoscalingTargetQueue);
  const warm = useSimulationStore((s) => s.warmUpCache);
  const stepsInit = useMemo<Step[]>(() => {
    const list: Step[] = [];
    if (q > 200) list.push({ id: 'inc-consumers', text: 'Increase consumer concurrency → watch queue drain', done: false });
    const last = rl.length ? rl[rl.length - 1] : undefined;
    if ((last?.dropped ?? 0) > 0) list.push({ id: 'raise-limit', text: 'Raise rate limit or enable auto-adaptive', done: false });
    if (err > 5) list.push({ id: 'check-breaker', text: 'Trip breaker to protect upstream, probe half-open', done: false });
    if (list.length === 0) list.push({ id: 'warm-cache', text: 'Warm-up cache to reduce latency', done: false });
    return list;
  }, []); // initialize once
  const [steps, setSteps] = useState<Step[]>(stepsInit);
  const execute = () => {
    steps.forEach((s) => {
      if (s.id === 'inc-consumers') inc(2);
      if (s.id === 'raise-limit') setTarget(40);
      if (s.id === 'warm-cache') warm();
    });
  };
  return (
    <Card title="BLUE TEAM — Runbook / Suggested Actions">
      <ul className="space-y-1 text-sm">
        {steps.map((s) => (
          <li key={s.id} className="flex items-center gap-2">
            <input type="checkbox" checked={s.done} onChange={(e) => setSteps((prev) => prev.map((x) => x.id === s.id ? { ...x, done: e.target.checked } : x))} />
            <span>{s.text}</span>
          </li>
        ))}
      </ul>
      <div className="mt-2">
        <Button onClick={execute}>Execute suggested action</Button>
      </div>
    </Card>
  );
}


