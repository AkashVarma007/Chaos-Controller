import { Card } from '@/components/ui/Card';
import { useSimulationStore } from '@/core/state';

function formatUptime(ms: number) {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${h}h ${m}m ${sec}s`;
}

export function SystemOverviewCard() {
  const status = useSimulationStore((s) => s.systemStatus);
  const region = useSimulationStore((s) => s.currentRegion);
  const boot = useSimulationStore((s) => s.bootStartedAt ?? Date.now());
  const errorRate = useSimulationStore((s) => s.errorRatePercent);
  const currentRps = useSimulationStore((s) => {
    if (typeof s.currentRps === 'number' && s.currentRps > 0) return s.currentRps;
    const last = s.rateLimitHistory.length ? s.rateLimitHistory[s.rateLimitHistory.length - 1] : undefined;
    return (last?.allowed ?? 0) + (last?.dropped ?? 0);
  });

  const color = status === 'HEALTHY' ? 'text-emerald-400' : status === 'DEGRADED' ? 'text-amber-400' : 'text-rose-400';

  return (
    <Card title="BLUE TEAM — System Overview">
      <div className="flex items-center justify-between">
        <div className={`text-xl font-semibold ${color}`}>{status}</div>
        <div className="text-xs text-slate-400">Region: <span className="text-slate-200">{region}</span></div>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-3 text-sm">
        <div className="flex justify-between"><span className="text-slate-400">Uptime</span><span>{formatUptime(Date.now() - boot)}</span></div>
        <div className="flex justify-between"><span className="text-slate-400">Req/s</span><span>{Math.round(currentRps).toLocaleString()}</span></div>
        <div className="flex justify-between"><span className="text-slate-400">Error rate</span><span>{errorRate.toFixed(1)}%</span></div>
      </div>
      <div className="mt-3 flex gap-2 text-xs">
        <button className="px-2 py-1 rounded border border-white/10 bg-white/5 hover:bg-white/10" onClick={() => document.querySelector('[data-panel="metrics"]')?.scrollIntoView({ behavior: 'smooth' })}>Open metrics</button>
        <button className="px-2 py-1 rounded border border-white/10 bg-white/5 hover:bg-white/10" onClick={() => document.querySelector('[data-panel="logs"]')?.scrollIntoView({ behavior: 'smooth' })}>Open logs</button>
        <button className="px-2 py-1 rounded border border-white/10 bg-white/5 hover:bg-white/10" onClick={() => document.querySelector('[data-panel="traces"]')?.scrollIntoView({ behavior: 'smooth' })}>Open traces</button>
      </div>
    </Card>
  );
}


