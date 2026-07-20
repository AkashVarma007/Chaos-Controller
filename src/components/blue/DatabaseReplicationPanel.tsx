import { useMemo, useState } from 'react';
import { useSimulationStore } from '@/core/state';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ChartWidget } from '@/components/common/ChartWidget';

export function DatabaseReplicationPanel() {
  const db = useSimulationStore((s) => s.dbStatus);
  const lagMs = useSimulationStore((s) => s.replicationLagMs);
  const rw = useSimulationStore((s) => s.readWriteMode ?? 'rw');
  const toggleRw = useSimulationStore((s) => s.toggleReadWriteMode);
  const failover = useSimulationStore((s) => s.handleKillDatabase);
  const [bins] = useState([5, 15, 25, 18, 9, 4, 2, 1, 0, 0]);
  const avg = useMemo(() => Math.round((bins.reduce((a,b,i)=>a+b*(i+1),0)/Math.max(1,bins.reduce((a,b)=>a+b,0)))*5), [bins]);

  const data = useMemo(() => {
    const now = Date.now();
    return Array.from({ length: 60 }).map((_, i) => ({ time: now - (60 - i) * 1000, v: Math.max(1, lagMs + Math.round((Math.random() - 0.5) * 10)) }));
  }, [lagMs]);

  return (
    <Card title="BLUE TEAM — Database & Replication">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div>
          <div className="text-sm">DB status: <span className="font-mono">{db}</span></div>
          <div className="mt-2 h-[120px]"><ChartWidget data={data} xKey="time" yKey="v" color="#f59e0b" /></div>
          <div className="mt-2 text-sm">Query latency (histogram — simulated). Avg ~ {avg} ms</div>
          <div className="mt-2 flex items-center gap-2">
            <Button variant="secondary" onClick={failover}>Trigger failover</Button>
            <Button onClick={toggleRw}>Toggle {rw.toUpperCase()}</Button>
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-400">Replica lag (ms)</div>
          <div className="text-2xl font-semibold">{lagMs} ms</div>
          <div className="mt-2 text-xs text-slate-400">Histogram bins:</div>
          <div className="mt-1 grid grid-cols-10 gap-1">
            {bins.map((b, i) => (<div key={i} className="bg-white/10" style={{ height: `${b*4}px` }} />))}
          </div>
        </div>
      </div>
    </Card>
  );
}


