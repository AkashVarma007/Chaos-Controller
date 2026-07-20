import { useSimulationStore } from '@/core/state';
import { Card } from '@/components/ui/Card';
import { SingleSeries } from '@/components/common/OverlayCharts';

export function ErrorRateHistoryCard() {
  const errorRateHistory = useSimulationStore((s) => s.errorRateHistory);
  return (
    <Card title="BLUE TEAM — Error Rate (%)">
      <SingleSeries data={errorRateHistory.map((p) => ({ time: p.time, value: p.errorRate }))} color="#f59e0b" />
    </Card>
  );
}


