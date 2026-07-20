import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ScenarioPresets } from './ScenarioPresets';
import { useSimulationStore } from '@/core/state';
import { CloudOff, DatabaseZap, Flame, Rocket, ServerCrash, RotateCw } from '@/core/icons';

export function ChaosControls() {
  const systemStatus = useSimulationStore((s) => s.systemStatus);
  const handleFlushCache = useSimulationStore((s) => s.handleFlushCache);
  const handleTerminateNode = useSimulationStore((s) => s.handleTerminateNode);
  const handleKillDatabase = useSimulationStore((s) => s.handleKillDatabase);
  const handleRegionOutage = useSimulationStore((s) => s.handleRegionOutage);
  const handleTrafficFlood = useSimulationStore((s) => s.handleTrafficFlood);
  const reset = useSimulationStore((s) => s.reset);

  const disabled = systemStatus !== 'HEALTHY';

  return (
    <div className="space-y-4">
      <ScenarioPresets />
      <Card title="Chaos Controls">
        <div className="grid grid-cols-1 gap-3">
          <Button onClick={handleFlushCache} disabled={disabled}><Flame className="inline mr-2" size={16} /> Flush Cache</Button>
          <Button onClick={handleTerminateNode} disabled={disabled}><ServerCrash className="inline mr-2" size={16} /> Terminate Node</Button>
          <Button onClick={handleKillDatabase} disabled={disabled} variant="danger"><DatabaseZap className="inline mr-2" size={16} /> Kill Database</Button>
          <Button onClick={handleRegionOutage} disabled={disabled} variant="secondary"><CloudOff className="inline mr-2" size={16} /> Region Outage</Button>
          <Button onClick={handleTrafficFlood} disabled={disabled} variant="secondary"><Rocket className="inline mr-2" size={16} /> Traffic Flood</Button>
        </div>
      </Card>

      <Card>
        <div className="grid grid-cols-1 gap-3">
          <Button onClick={reset} variant="secondary"><RotateCw className="inline mr-2" size={16} /> Reset</Button>
        </div>
      </Card>
    </div>
  );
}


