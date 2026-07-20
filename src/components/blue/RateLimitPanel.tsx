import { useSimulationStore } from '@/core/state';
import { Button } from '../ui/Button';

export function RateLimitPanel() {
  const rateLimit = useSimulationStore((s) => s.rateLimit);
  const rateLimitState = useSimulationStore((s) => s.rateLimitState);
  const setRateLimit = useSimulationStore((s) => s.setRateLimit);
  return (
    <div className="space-y-2 text-sm">
      <div>Limit: {rateLimit.perSecond}/s, burst {rateLimit.burst}</div>
      <div>Dropped/s: <span className="font-mono">{Math.round(rateLimitState.droppedPerSec)}</span></div>
      <div className="flex gap-2">
        <Button variant="secondary" onClick={() => setRateLimit({ perSecond: 200, burst: 400 })}>Looser</Button>
        <Button variant="secondary" onClick={() => setRateLimit({ perSecond: 80, burst: 160 })}>Tighter</Button>
      </div>
    </div>
  );
}


