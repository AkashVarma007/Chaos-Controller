import { Card } from '@/components/ui/Card';
import { useBlueSnapshot } from '@/core/hooks/useBlueSnapshot';

function formatUptime(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

function statusColor(status: string) {
  if (status === 'HEALTHY') return 'text-emerald-300';
  if (status === 'DEGRADED') return 'text-amber-300';
  return 'text-rose-300';
}

export function SystemOverviewLite() {
  const snapshotState = useBlueSnapshot();

  return (
    <Card title="System Overview">
      {snapshotState.status === 'loading' && (
        <div className="text-sm text-white/70">Loading metrics…</div>
      )}
      {snapshotState.status === 'error' && (
        <div className="text-sm text-rose-300">
          Failed to load metrics: {snapshotState.error?.message ?? 'unknown error'}
        </div>
      )}
      {snapshotState.status === 'ready' && snapshotState.data && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wide text-white/60">System Health</p>
              <p className={`text-2xl font-semibold ${statusColor(snapshotState.data.systemStatus)}`}>
                {snapshotState.data.systemStatus}
              </p>
            </div>
            <div className="text-right text-xs text-white/60">
              <p>Active Region: <span className="text-white/80">{snapshotState.data.currentRegion}</span></p>
              <p>Uptime: <span className="text-white/80">{formatUptime(Date.now() - snapshotState.data.bootStartedAt)}</span></p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded border border-white/10 bg-white/5 p-3">
              <p className="text-white/60 text-xs uppercase">Current Req/s</p>
              <p className="text-lg font-semibold text-white">{snapshotState.data.currentRps.toFixed(2)}</p>
            </div>
            <div className="rounded border border-white/10 bg-white/5 p-3">
              <p className="text-white/60 text-xs uppercase">Error Rate %</p>
              <p className="text-lg font-semibold text-white">{snapshotState.data.errorRatePercent.toFixed(2)}%</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <a className="underline text-white/80" href="#metrics">Open full metrics</a>
            <a className="underline text-white/80" href="#logs">Open logs</a>
            <a className="underline text-white/80" href="#traces">Open traces</a>
          </div>
        </div>
      )}
    </Card>
  );
}
