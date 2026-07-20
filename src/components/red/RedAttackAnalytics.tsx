import { OverlayTwoSeries, SingleSeries } from '@/components/common/OverlayCharts';

export function RedAttackAnalytics(props: {
  attack: Array<{ time: number; value: number }>;
  allowed: Array<{ time: number; value: number }>;
  dropped: Array<{ time: number; value: number }>;
}) {
  return (
    <div className="space-y-2">
      <OverlayTwoSeries
        a={props.attack}
        b={props.allowed}
        aColor="#ef4444"
        bColor="#10b981"
      />
      <div className="h-[140px]">
        <SingleSeries data={props.dropped} color="#f43f5e" />
      </div>
      <div className="text-xs text-slate-400">
        Red: Attack req/s, Green: Allowed req/s, Pink: Dropped req/s
      </div>
    </div>
  );
}


