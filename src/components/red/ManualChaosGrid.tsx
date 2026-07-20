import { useMemo, useRef, useState } from 'react';
import { useSimulationStore } from '@/core/state';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

type Severity = 'low' | 'med' | 'high';

type ToolSpec = {
  id: string;
  label: string;
  handler: (severity: Severity) => void;
  defaultTarget?: string;
  defaultIntensity?: number;
  safety?: boolean;
  requiredRole?: 'viewer'|'operator'|'admin';
};

function ToolCard(props: { spec: ToolSpec }) {
  const currentRole = useSimulationStore((s) => s.currentUser.role);
  const hasPermission = useSimulationStore((s) => s.hasPermission);
  const [severity, setSeverity] = useState<Severity>('med');
  const [target, setTarget] = useState(props.spec.defaultTarget ?? 'service:orders');
  const [cooldown, setCooldown] = useState(0);
  const cooldownRef = useRef<number | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  function trigger() {
    if (cooldown > 0) return;
    if (props.spec.safety && !confirmOpen) {
      setConfirmOpen(true);
      return;
    }
    if (props.spec.requiredRole && !hasPermission(mapAction(props.spec.id))) {
      setConfirmOpen(true);
      return;
    }
    props.spec.handler(severity);
    setConfirmOpen(false);
    setCooldown(5);
    if (cooldownRef.current) window.clearInterval(cooldownRef.current);
    cooldownRef.current = window.setInterval(() => {
      setCooldown((c) => {
        if (c <= 1) {
          if (cooldownRef.current) window.clearInterval(cooldownRef.current);
          cooldownRef.current = null;
          return 0;
        }
        return c - 1;
      });
    }, 1000);
  }

  return (
    <div className="rounded border border-white/10 p-2">
      <div className="text-sm font-medium">{props.spec.label}</div>
      <div className="text-[11px] text-slate-500 mb-2">target</div>
      <input className="w-full bg-bg/60 border border-white/10 rounded px-2 py-1 text-sm mb-2" value={target} onChange={(e) => setTarget(e.target.value)} />
      <div className="flex items-center justify-between mb-2">
        <label className="text-[11px] text-slate-500">severity</label>
        <select className="bg-bg/60 border border-white/10 rounded px-2 py-1 text-sm" value={severity} onChange={(e) => setSeverity(e.target.value as Severity)}>
          <option value="low">Low</option>
          <option value="med">Med</option>
          <option value="high">High</option>
        </select>
      </div>
      <div className="flex items-center justify-between mb-2">
        <div className="text-[11px] text-slate-500">cooldown</div>
        <div className="text-xs font-mono">{cooldown}s</div>
      </div>
      <div className="flex items-center justify-between">
        {props.spec.safety ? <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-400/20">safety</span> : <span />}
        <Button onClick={trigger} onContextMenu={(e) => { e.preventDefault(); setConfirmOpen(true); }} disabled={cooldown > 0}>
          Run
        </Button>
      </div>
      <ConfirmDialog
        open={confirmOpen}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => { setConfirmOpen(false); trigger(); }}
        title="Confirm action"
        message={<span>Execute <span className="font-semibold">{props.spec.label}</span> with severity <span className="font-mono">{severity}</span> on <span className="font-mono">{target}</span>?</span>}
        requiredRole={props.spec.requiredRole}
        currentRole={currentRole}
      />
    </div>
  );
}

export function ManualChaosGrid() {
  const store = useSimulationStore.getState();
  const specs: ToolSpec[] = useMemo(() => [
    { id: 'flush', label: 'Flush Cache', handler: () => store.handleFlushCache(), safety: false, requiredRole: 'operator' },
    { id: 'kill-db', label: 'Kill DB', handler: () => store.handleKillDatabase(), safety: true, requiredRole: 'admin' },
    { id: 'terminate', label: 'Terminate Node', handler: () => store.handleTerminateNode(), safety: true, requiredRole: 'operator' },
    { id: 'region', label: 'Region Outage', handler: () => store.handleRegionOutage(), safety: true, requiredRole: 'admin' },
    { id: 'flood', label: 'Traffic Flood', handler: () => store.handleTrafficFlood(), safety: false, requiredRole: 'operator' },
    { id: 'latency', label: 'Latency Inject', handler: (sev: Severity) => store.handleLatencyInject(sev), safety: false, requiredRole: 'operator' },
    { id: 'partition', label: 'Network Partition', handler: (sev: Severity) => store.handleNetworkPartition(sev), safety: true, requiredRole: 'admin' },
    { id: 'error', label: 'Error Inject', handler: (sev: Severity) => store.handleErrorInject(sev), safety: false, requiredRole: 'operator' },
    { id: 'disk', label: 'Disk Saturation', handler: (sev: Severity) => store.handleDiskSaturation(sev), safety: true, requiredRole: 'admin' },
    { id: 'queue', label: 'Queue Jam', handler: (sev: Severity) => store.handleQueueJam(sev), safety: false, requiredRole: 'operator' },
  ], [store]);

  return (
    <Card title="RED TEAM — Manual Chaos Tools">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {specs.map((s) => <ToolCard key={s.id} spec={s} />)}
      </div>
    </Card>
  );
}

function mapAction(id: string): string {
  const map: Record<string, string> = {
    'kill-db': 'system.kill-db',
    'region': 'system.region-outage',
    'terminate': 'system.terminate-node',
    'partition': 'system.network-partition',
    'disk': 'system.disk-saturation',
  };
  return map[id] ?? 'attack.create';
}


