import { useSimulationStore } from '@/core/state';
import { Button } from '../ui/Button';

export function DLQWidget() {
  const dlqDepth = useSimulationStore((s) => s.dlqDepth);
  const reprocessDLQ = useSimulationStore((s) => s.reprocessDLQ);
  return (
    <div className="flex items-center justify-between">
      <div className="text-sm">DLQ depth: <span className="font-mono">{dlqDepth}</span></div>
      <Button variant="secondary" onClick={() => reprocessDLQ(Math.ceil(dlqDepth/2))} disabled={dlqDepth===0}>Reprocess</Button>
    </div>
  );
}


