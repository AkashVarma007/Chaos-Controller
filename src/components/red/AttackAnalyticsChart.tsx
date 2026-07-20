import { useMemo, useState } from 'react';
import { useSimulationStore } from '@/core/state';
import { Card } from '@/components/ui/Card';
import { OverlayTwoSeries, SingleSeries } from '@/components/common/OverlayCharts';

function movingAvg(series: Array<{ time: number; value: number }>, window: number) {
  if (window <= 1) return series;
  const out: typeof series = [];
  for (let i = 0; i < series.length; i++) {
    const start = Math.max(0, i - window + 1);
    const slice = series.slice(start, i + 1);
    const avg = slice.reduce((acc, p) => acc + p.value, 0) / slice.length;
    out.push({ time: series[i].time, value: avg });
  }
  return out;
}

export function AttackAnalyticsChart() {
  const attacks = useSimulationStore((s) => s.activeAttacks);
  const selectedId = useSimulationStore((s) => s.selectedAttackId);
  const [seconds, setSeconds] = useState(60);
  const [smooth, setSmooth] = useState(false);
  const a = attacks.find((x) => x.id === selectedId) ?? attacks[0];

  const { sent, allowed, dropped, p95, p99 } = useMemo(() => {
    if (!a) return { sent: [], allowed: [], dropped: [], p95: [], p99: [] };
    const now = Date.now();
    const cutoff = now - seconds * 1000;
    const pts = a.stats.series.filter((p) => p.time >= cutoff);
    const sent = pts.map((p) => ({ time: p.time, value: p.sent }));
    const allowed = pts.map((p) => ({ time: p.time, value: p.allowed }));
    const dropped = pts.map((p) => ({ time: p.time, value: p.dropped }));
    const window = smooth ? 5 : 1;
    const s2 = movingAvg(sent, window);
    const a2 = movingAvg(allowed, window);
    const d2 = movingAvg(dropped, window);
    // crude p95/p99 as scaled allowed line for demo purposes
    const p95 = a2.map((p) => ({ time: p.time, value: p.value * 0.95 }));
    const p99 = a2.map((p) => ({ time: p.time, value: p.value * 0.99 }));
    return { sent: s2, allowed: a2, dropped: d2, p95, p99 };
  }, [a?.stats.series, seconds, smooth]);

  return (
    <Card title="RED TEAM — Attack Analytics">
      {a ? (
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs">
            <span>Timeframe</span>
            <select className="bg-bg/60 border border-white/10 rounded px-2 py-1" value={seconds} onChange={(e) => setSeconds(Number(e.target.value))}>
              <option value={30}>30s</option>
              <option value={60}>1m</option>
              <option value={300}>5m</option>
              <option value={900}>15m</option>
            </select>
            <label className="inline-flex items-center gap-1">
              <input type="checkbox" checked={smooth} onChange={(e) => setSmooth(e.target.checked)} /> smoothing
            </label>
            <span className="ml-auto text-slate-500">p95/p99 overlays</span>
          </div>
          <OverlayTwoSeries a={sent} b={allowed} aColor="#ef4444" bColor="#10b981" />
          <div className="h-[120px]">
            <SingleSeries data={dropped} color="#f43f5e" />
          </div>
          <div className="h-[120px]">
            <SingleSeries data={p95} color="#94a3b8" />
          </div>
          <div className="h-[120px]">
            <SingleSeries data={p99} color="#60a5fa" />
          </div>
        </div>
      ) : (
        <div className="text-sm text-slate-400">No active attack</div>
      )}
    </Card>
  );
}


