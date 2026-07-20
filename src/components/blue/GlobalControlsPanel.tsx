import { useSimulationStore } from '@/core/state';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export function GlobalControlsPanel() {
  const pause = useSimulationStore((s) => s.setSimulationPaused);
  const paused = useSimulationStore((s) => s.simulationPaused);
  const reset = useSimulationStore((s) => s.reset);
  const exportSession = useSimulationStore((s) => s.exportSession);
  const mode = useSimulationStore((s) => s.destructiveMode);
  const setMode = useSimulationStore((s) => s.setDestructiveMode);

  return (
    <Card title="BLUE TEAM — Global Controls">
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => pause(!paused)}>{paused ? 'Start' : 'Stop'} simulation</Button>
        <Button variant="secondary" onClick={() => {
          const data = exportSession();
          const blob = new Blob([data], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `session-${Date.now()}.json`;
          a.click();
          URL.revokeObjectURL(url);
        }}>Snapshot / Export</Button>
        <Button variant="danger" onClick={() => { pause(true); reset(); }}>Kill switch</Button>
        <label className="ml-auto text-xs inline-flex items-center gap-2">
          Mode
          <select className="bg-bg/60 border border-white/10 rounded px-2 py-1" value={mode} onChange={(e) => setMode(e.target.value as any)}>
            <option value="real">Real</option>
            <option value="demo">Demo-only</option>
          </select>
        </label>
      </div>
    </Card>
  );
}


