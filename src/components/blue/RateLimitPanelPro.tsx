import { useSimulationStore } from '@/core/state';
import { Card } from '@/components/ui/Card';
import { RateLimitHistoryCard } from '@/components/blue/charts/RateLimitHistoryCard';
import { Button } from '@/components/ui/Button';
import { useMemo, useState } from 'react';

export function RateLimitPanelPro() {
  const rl = useSimulationStore((s) => s.rateLimit);
  const state = useSimulationStore((s) => s.rateLimitState);
  const totals = useSimulationStore((s) => s.rateLimitTotals);
  const setRateLimit = useSimulationStore((s) => s.setRateLimit);
  const auto = useSimulationStore((s) => s.rateLimitAuto);
  const setAuto = useSimulationStore((s) => s.setRateLimitAuto);
  const resetCounters = useSimulationStore((s) => s.resetRateLimitCounters);
  const hist = useSimulationStore((s) => s.rateLimitHistory);

  const [manual, setManual] = useState(rl.perSecond);

  const last = hist.length ? hist[hist.length - 1] : undefined;
  const rps = (last?.allowed ?? 0) + (last?.dropped ?? 0);
  const rate429 = rps > 0 ? Math.round(((last?.dropped ?? 0) / rps) * 100) : 0;

  const gaugePct = useMemo(() => {
    const pct = Math.min(100, Math.round((manual / Math.max(1, rl.burst)) * 100));
    return pct;
  }, [manual, rl.burst]);

  return (
    <Card title="BLUE TEAM — Rate Limiting">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div>
          <div className="text-xs text-slate-400 mb-1">Threshold (req/s)</div>
          <div className="w-full h-2 bg-slate-800 rounded overflow-hidden">
            <div className="h-full bg-emerald-500" style={{ width: `${gaugePct}%` }} />
          </div>
          <div className="mt-2 text-sm flex items-center gap-2">
            <input className="bg-bg/60 border border-white/10 rounded px-2 py-1 text-sm w-24" type="number" value={manual} onChange={(e) => setManual(Number(e.target.value))} />
            <Button variant="secondary" onClick={() => setRateLimit({ perSecond: manual, burst: rl.burst })}>Apply</Button>
            <label className="inline-flex items-center gap-1 text-xs">
              <input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} /> Auto-adaptive
            </label>
            <Button variant="secondary" onClick={resetCounters}>Reset</Button>
          </div>
          <div className="mt-2 text-xs grid grid-cols-2 gap-1">
            <div className="flex justify-between"><span className="text-slate-400">429 %</span><span>{rate429}%</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Dropped total</span><span>{totals.dropped.toLocaleString()}</span></div>
          </div>
          <div className="mt-2 text-xs text-slate-400" data-panel="metrics">Recent policy/log events in Event Log</div>
        </div>
        <div>
          <RateLimitHistoryCard />
        </div>
      </div>
    </Card>
  );
}


