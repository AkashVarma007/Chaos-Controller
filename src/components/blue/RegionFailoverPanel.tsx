import { useSimulationStore } from '@/core/state';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export function RegionFailoverPanel() {
  const region = useSimulationStore((s) => s.currentRegion);
  const dns = useSimulationStore((s) => s.dnsHealth ?? 'OK');
  const last = useSimulationStore((s) => s.lastFailoverAt);
  const policy = useSimulationStore((s) => s.routingPolicy ?? 'latency');
  const force = useSimulationStore((s) => s.forceDnsFailover);
  const toggle = useSimulationStore((s) => s.toggleRoutingPolicy);
  const partition = useSimulationStore((s) => s.handleNetworkPartition);

  return (
    <Card title="BLUE TEAM — Region / Failover">
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="flex justify-between"><span className="text-slate-400">Active region</span><span className="font-mono">{region}</span></div>
        <div className="flex justify-between"><span className="text-slate-400">DNS health</span><span className={dns==='OK'?'text-emerald-400':'text-amber-400'}>{dns}</span></div>
        <div className="flex justify-between"><span className="text-slate-400">Last failover</span><span>{last ? new Date(last).toLocaleTimeString() : '—'}</span></div>
        <div className="flex justify-between"><span className="text-slate-400">Routing policy</span><span className="font-mono">{policy}</span></div>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button onClick={force}>Force DNS failover</Button>
        <Button variant="secondary" onClick={() => partition('med')}>Simulate inter-region partition</Button>
        <Button variant="secondary" onClick={toggle}>Toggle routing policy</Button>
      </div>
    </Card>
  );
}


