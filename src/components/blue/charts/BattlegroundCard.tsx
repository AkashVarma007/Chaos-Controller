import { Card } from '@/components/ui/Card';
import { BattlegroundChart } from '@/components/common/OverlayCharts';
import { useSimulationStore } from '@/core/state';

export function BattlegroundCard(props: {
  attack: Array<{ time: number; value: number }>;
}) {
  const latencyHistory = useSimulationStore((s) => s.latencyHistory);
  return (
    <Card title="BATTLEGROUND — Attack vs Latency">
      <BattlegroundChart latency={latencyHistory} attack={props.attack} />
      <div className="mt-2 flex items-center gap-4 text-xs">
        <span className="inline-flex items-center gap-2"><span className="inline-block h-2 w-2 rounded-full bg-red-500"></span> Red: Attack Traffic (req/s)</span>
        <span className="inline-flex items-center gap-2"><span className="inline-block h-2 w-2 rounded-full bg-blue-500"></span> Blue: API Latency (ms)</span>
      </div>
    </Card>
  );
}


