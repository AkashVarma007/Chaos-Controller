import { useSimulationStore } from '@/core/state';
import { Card } from '@/components/ui/Card';
import { OverlayTwoSeries } from '@/components/common/OverlayCharts';

export function AutoscalingHistoryCard() {
  const autoscalingHistory = useSimulationStore((s) => s.autoscalingHistory);
  return (
    <Card title="BLUE TEAM — Autoscaling Desired vs Actual">
      <OverlayTwoSeries
        a={autoscalingHistory.map((p) => ({ time: p.time, value: p.desired }))}
        b={autoscalingHistory.map((p) => ({ time: p.time, value: p.actual }))}
        aColor="#94a3b8"
        bColor="#60a5fa"
      />
    </Card>
  );
}


