import { useSimulationStore } from '@/core/state';
import { Button } from '../ui/Button';

export function CacheWidget() {
  const cacheHitRatio = useSimulationStore((s) => s.cacheHitRatio);
  const handleFlushCache = useSimulationStore((s) => s.handleFlushCache);
  return (
    <div className="flex items-center justify-between">
      <div className="text-sm">Cache hit ratio: <span className="font-mono">{Math.round(cacheHitRatio)}%</span></div>
      <Button variant="secondary" onClick={handleFlushCache}>Flush</Button>
    </div>
  );
}


