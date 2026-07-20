import { useSimulationStore } from '@/core/state';
import { Button } from '../ui/Button';

export function DeploymentRollout() {
  const deployment = useSimulationStore((s) => s.deployment);
  const startDeployment = useSimulationStore((s) => s.startDeployment);
  const finishDeployment = useSimulationStore((s) => s.finishDeployment);

  const running = !!deployment.strategy && deployment.progress < 100;

  return (
    <div className="space-y-2">
      <div className="text-sm">Strategy: {deployment.strategy ?? '—'}</div>
      <div className="w-full h-2 bg-slate-800 rounded overflow-hidden">
        <div className="h-full bg-emerald-500" style={{ width: `${deployment.progress}%` }} />
      </div>
      <div className="flex gap-2">
        <Button onClick={() => startDeployment({ strategy: 'canary' })} variant="secondary">Start Canary</Button>
        <Button onClick={() => finishDeployment()} disabled={!running}>Finish</Button>
      </div>
    </div>
  );
}


