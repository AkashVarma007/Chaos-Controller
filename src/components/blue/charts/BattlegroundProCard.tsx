import { useMemo, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from '@/core/charts';

export function BattlegroundProCard(props: {
  attack: Array<{ time: number; value: number }>;
  latency: Array<{ time: number; latency: number }>;
  onCorrelate?: (when: number) => void;
}) {
  const [seconds, setSeconds] = useState(60);
  const [showRed, setShowRed] = useState(true);
  const [showBlue, setShowBlue] = useState(true);
  const [showP95, setShowP95] = useState(false);
  const [showP99, setShowP99] = useState(false);

  const { attack, latency, p95, p99 } = useMemo(() => {
    const now = Date.now();
    const cutoff = now - seconds * 1000;
    const attack = props.attack.filter((p) => p.time >= cutoff).map((p) => ({ ...p }));
    const latency = props.latency.filter((p) => p.time >= cutoff).map((p) => ({ time: p.time, latency: p.latency }));
    const p95 = latency.map((p) => ({ time: p.time, v: p.latency * 1.2 }));
    const p99 = latency.map((p) => ({ time: p.time, v: p.latency * 1.4 }));
    return { attack, latency, p95, p99 };
  }, [props.attack, props.latency, seconds]);

  return (
    <Card title="BATTLEGROUND — Attack vs Latency (Pro)">
      <div className="flex items-center gap-2 text-xs mb-2">
        <span>Timeframe</span>
        <select className="bg-bg/60 border border-white/10 rounded px-2 py-1" value={seconds} onChange={(e) => setSeconds(Number(e.target.value))}>
          <option value={30}>30s</option>
          <option value={60}>1m</option>
          <option value={300}>5m</option>
          <option value={900}>15m</option>
        </select>
        <label className="inline-flex items-center gap-1"><input type="checkbox" checked={showRed} onChange={(e) => setShowRed(e.target.checked)} /> Red</label>
        <label className="inline-flex items-center gap-1"><input type="checkbox" checked={showBlue} onChange={(e) => setShowBlue(e.target.checked)} /> Blue</label>
        <label className="inline-flex items-center gap-1"><input type="checkbox" checked={showP95} onChange={(e) => setShowP95(e.target.checked)} /> p95</label>
        <label className="inline-flex items-center gap-1"><input type="checkbox" checked={showP99} onChange={(e) => setShowP99(e.target.checked)} /> p99</label>
      </div>
      <div className="h-[280px]">
        <ResponsiveContainer>
          <AreaChart
            data={[]}
            onClick={(e: any) => {
              if (e?.activeLabel && props.onCorrelate) props.onCorrelate(e.activeLabel);
            }}
          >
            <defs>
              <linearGradient id="bgRed" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0.05} />
              </linearGradient>
              <linearGradient id="bgBlue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
            <XAxis dataKey="time" type="number" domain={['dataMin', 'dataMax']} tickFormatter={(t) => new Date(t).toLocaleTimeString([], { minute: '2-digit', second: '2-digit' })} stroke="#94a3b8" tickLine={false} />
            <YAxis yAxisId="left" orientation="left" stroke="#94a3b8" tickLine={false} />
            <YAxis yAxisId="right" orientation="right" stroke="#94a3b8" tickLine={false} />
            <Tooltip contentStyle={{ background: '#0f1521', border: '1px solid rgba(255,255,255,0.1)' }} labelFormatter={(t) => new Date(t).toLocaleTimeString()} />
            {showBlue ? (
              <Area yAxisId="left" type="monotone" dataKey="latency" data={latency} stroke="#3b82f6" fill="url(#bgBlue)" isAnimationActive={false} />
            ) : null}
            {showRed ? (
              <Area yAxisId="right" type="monotone" dataKey="value" data={attack} stroke="#ef4444" fill="url(#bgRed)" isAnimationActive={false} />
            ) : null}
            {showP95 ? (
              <Area yAxisId="left" type="monotone" dataKey="v" data={p95} stroke="#94a3b8" fillOpacity={0} isAnimationActive={false} />
            ) : null}
            {showP99 ? (
              <Area yAxisId="left" type="monotone" dataKey="v" data={p99} stroke="#60a5fa" fillOpacity={0} isAnimationActive={false} />
            ) : null}
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-2 flex items-center gap-4 text-xs">
        <span className="inline-flex items-center gap-2"><span className="inline-block h-2 w-2 rounded-full bg-red-500"></span> Red: Attack Traffic (req/s)</span>
        <span className="inline-flex items-center gap-2"><span className="inline-block h-2 w-2 rounded-full bg-blue-500"></span> Blue: API Latency (ms)</span>
      </div>
    </Card>
  );
}


