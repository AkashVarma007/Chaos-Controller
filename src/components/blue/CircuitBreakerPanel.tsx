import { useSimulationStore } from '@/core/state';
import { Button } from '../ui/Button';

export function CircuitBreakerPanel() {
  const circuitBreaker = useSimulationStore((s) => s.circuitBreaker);
  const tripCircuitBreaker = useSimulationStore((s) => s.tripCircuitBreaker);
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="text-sm">State: <span className="font-mono">{circuitBreaker}</span></div>
      <div className="flex gap-2">
        <Button onClick={() => tripCircuitBreaker('CLOSED')} variant="secondary">Close</Button>
        <Button onClick={() => tripCircuitBreaker('HALF_OPEN')} variant="secondary">Half</Button>
        <Button onClick={() => tripCircuitBreaker('OPEN')} variant="danger">Open</Button>
      </div>
    </div>
  );
}


