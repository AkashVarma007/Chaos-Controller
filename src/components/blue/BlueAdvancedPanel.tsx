import { useState } from 'react';
import { useSimulationStore } from '@/core/state';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { DeploymentRollout } from '@/components/blue/DeploymentRollout';
import { DLQWidget } from '@/components/blue/DLQWidget';
import { BulkheadPanel } from '@/components/blue/BulkheadPanel';
import { TracingTimeline } from '@/components/blue/TracingTimeline';
import { DependencyGraph } from '@/components/blue/DependencyGraph';

export function BlueAdvancedPanel() {
  const [expanded, setExpanded] = useState(false);
  return (
    <Card title="BLUE TEAM — Advanced Telemetry">
      <div className="flex justify-end mb-2">
        <Button variant="secondary" onClick={() => setExpanded((v) => !v)}>{expanded ? 'Hide' : 'Show'} More</Button>
      </div>
      {expanded ? (
        <div className="space-y-3">
          <TelemetryStats />
          <Card title="Deployment Rollout">
            <DeploymentRollout />
          </Card>
          <Card title="DLQ">
            <DLQWidget />
          </Card>
          <Card title="Bulkheads">
            <BulkheadPanel />
          </Card>
          <Card title="Tracing">
            <TracingTimeline />
          </Card>
          <Card title="Dependencies">
            <DependencyGraph />
          </Card>
        </div>
      ) : null}
    </Card>
  );
}

function TelemetryStats() {
  const lat = useSimulationStore((s) => s.latencyHistory);
  const p = computePercentiles(lat.map((x) => x.latency));
  return (
    <div className="grid grid-cols-3 gap-2">
      <div className="rounded border border-white/10 bg-white/5 px-3 py-2">
        <div className="text-[11px] uppercase tracking-wide text-slate-400">p50</div>
        <div className="text-sm font-semibold">{Math.round(p.p50)} ms</div>
      </div>
      <div className="rounded border border-white/10 bg-white/5 px-3 py-2">
        <div className="text-[11px] uppercase tracking-wide text-slate-400">p95</div>
        <div className="text-sm font-semibold">{Math.round(p.p95)} ms</div>
      </div>
      <div className="rounded border border-white/10 bg-white/5 px-3 py-2">
        <div className="text-[11px] uppercase tracking-wide text-slate-400">p99</div>
        <div className="text-sm font-semibold">{Math.round(p.p99)} ms</div>
      </div>
    </div>
  );
}

function computePercentiles(arr: number[]) {
  if (arr.length === 0) return { p50: 0, p95: 0, p99: 0 };
  const sorted = [...arr].sort((a, b) => a - b);
  const pick = (p: number) => sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))];
  return { p50: pick(50), p95: pick(95), p99: pick(99) };
}


