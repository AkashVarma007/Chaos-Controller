import { Activity } from '@/core/icons';
import { Badge } from './ui/Badge';
import { useSimulationStore } from '@/core/state';

export function Header() {
  const systemStatus = useSimulationStore((s) => s.systemStatus);
  const currentRegion = useSimulationStore((s) => s.currentRegion);
  const dbStatus = useSimulationStore((s) => s.dbStatus);
  const cacheStatus = useSimulationStore((s) => s.cacheStatus);

  return (
    <header className="border-b border-white/10 bg-bg/80 backdrop-blur sticky top-0 z-50">
      <div className="mx-auto w-full max-w-none px-6 py-2 flex items-center gap-3">
        <Activity className="text-emerald-400" size={18} />
        <h1 className="text-base font-semibold">Chaos Control Panel</h1>
        <div className="ml-auto flex items-center gap-2">
          <Badge label={`System: ${systemStatus}`} variant={systemStatusToVariant(systemStatus)} />
          <Badge label={`Region: ${currentRegion}`} variant="info" />
          <Badge label={`DB: ${dbStatus}`} variant={dbStatus === 'ONLINE' ? 'success' : 'warning'} />
          <Badge label={`Cache: ${cacheStatus}`} variant={cacheStatus === 'HEALTHY' ? 'success' : 'warning'} />
        </div>
      </div>
    </header>
  );
}

function systemStatusToVariant(status: 'HEALTHY' | 'DEGRADED' | 'OFFLINE') {
  if (status === 'HEALTHY') return 'success';
  if (status === 'DEGRADED') return 'warning';
  return 'danger';
}


