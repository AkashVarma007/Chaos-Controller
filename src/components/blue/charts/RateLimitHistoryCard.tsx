import { useSimulationStore } from '@/core/state';
import { Card } from '@/components/ui/Card';
import { OverlayTwoSeries } from '@/components/common/OverlayCharts';

export function RateLimitHistoryCard() {
  const rateLimitHistory = useSimulationStore((s) => s.rateLimitHistory);
  return (
    <Card title="BLUE TEAM — Rate Limit Allowed vs Dropped">
      <OverlayTwoSeries
        a={rateLimitHistory.map((p) => ({ time: p.time, value: p.allowed }))}
        b={rateLimitHistory.map((p) => ({ time: p.time, value: p.dropped }))}
        aColor="#10b981"
        bColor="#ef4444"
      />
    </Card>
  );
}


