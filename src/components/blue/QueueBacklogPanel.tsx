import { useMemo, useState } from 'react';
import { useSimulationStore } from '@/core/state';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ChartWidget } from '@/components/common/ChartWidget';

export function QueueBacklogPanel() {
  const qHist = useSimulationStore((s) => s.queueHistory);
  const dlq = useSimulationStore((s) => s.dlqDepth);
  const reprocess = useSimulationStore((s) => s.reprocessDLQ);
  const purge = useSimulationStore((s) => s.purgeDLQ);
  const consumersPaused = useSimulationStore((s) => s.consumersPaused);
  const pause = useSimulationStore((s) => s.pauseConsumers);
  const count = useSimulationStore((s) => s.consumerCount);
  const inc = useSimulationStore((s) => s.increaseConsumerConcurrency);
  const [incBy, setIncBy] = useState(1);

  const data = useMemo(() => qHist.slice(-60).map((p) => ({ time: p.time, v: p.depth })), [qHist]);
  const drainRate = useMemo(() => {
    const a = qHist.length >= 2 ? qHist[qHist.length - 2].depth : 0;
    const b = qHist.length >= 1 ? qHist[qHist.length - 1].depth : 0;
    return Math.max(0, a - b);
  }, [qHist]);

  return (
    <Card title="BLUE TEAM — Queue & Backlog">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div>
          <div className="h-[120px]">
            <ChartWidget data={data} xKey="time" yKey="v" color="#a78bfa" />
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
            <div className="flex justify-between"><span className="text-slate-400">Drain rate</span><span>{drainRate} msg/s</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Consumers</span><span>{count} {consumersPaused ? '(paused)' : ''}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">DLQ size</span><span>{dlq}</span></div>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <Button variant="secondary" onClick={() => pause(!consumersPaused)}>{consumersPaused ? 'Resume' : 'Pause'} consumer</Button>
            <input className="w-16 bg-bg/60 border border-white/10 rounded px-2 py-1 text-sm" type="number" value={incBy} onChange={(e) => setIncBy(Number(e.target.value))} />
            <Button onClick={() => inc(incBy)}>Increase concurrency</Button>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <Button variant="secondary" onClick={() => reprocess(Math.ceil(dlq/2))} disabled={dlq===0}>Reprocess DLQ</Button>
            <Button variant="danger" onClick={purge} disabled={dlq===0}>Purge DLQ</Button>
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-400" data-panel="logs">Top message types (simulated)</div>
          <ul className="mt-1 text-xs text-slate-300 list-disc pl-4">
            <li>order.created — 12</li>
            <li>payment.processed — 7</li>
          </ul>
        </div>
      </div>
    </Card>
  );
}


