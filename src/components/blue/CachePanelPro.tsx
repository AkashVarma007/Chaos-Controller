import { useSimulationStore } from '@/core/state';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export function CachePanelPro() {
  const hit = useSimulationStore((s) => s.cacheHitRatio);
  const miss = Math.max(0, 100 - hit);
  const avg = useSimulationStore((s) => s.cacheAvgLatencyMs ?? 8);
  const status = useSimulationStore((s) => s.cacheStatus);
  const ttl = useSimulationStore((s) => s.cacheTTLSeconds ?? 300);
  const setTTL = useSimulationStore((s) => s.setCacheTTL);
  const flush = useSimulationStore((s) => s.handleFlushCache);
  const warm = useSimulationStore((s) => s.warmUpCache);

  return (
    <Card title="BLUE TEAM — Cache">
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="flex justify-between"><span className="text-slate-400">Hit rate</span><span>{Math.round(hit)}%</span></div>
        <div className="flex justify-between"><span className="text-slate-400">Miss rate</span><span>{Math.round(miss)}%</span></div>
        <div className="flex justify-between"><span className="text-slate-400">Avg latency</span><span>{avg} ms</span></div>
        <div className="flex justify-between"><span className="text-slate-400">Status</span><span className="font-mono">{status}</span></div>
      </div>
      <div className="mt-2">
        <div className="text-xs text-slate-400 mb-1">Rebuild progress</div>
        <div className="w-full h-2 bg-slate-800 rounded overflow-hidden">
          <div className={`h-full ${status==='FLUSHED'?'bg-amber-500':'bg-emerald-500'}`} style={{ width: `${status==='FLUSHED'? 40 : 100}%` }} />
        </div>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <Button variant="secondary" onClick={flush}>Flush cache</Button>
        <Button onClick={warm}>Warm-up</Button>
        <span className="text-xs text-slate-400">TTL</span>
        <input className="w-20 bg-bg/60 border border-white/10 rounded px-2 py-1 text-sm" type="number" value={ttl} onChange={(e) => setTTL(Number(e.target.value))} />
      </div>
    </Card>
  );
}


