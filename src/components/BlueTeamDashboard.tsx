import { SystemOverviewLite } from '@/components/blue/SystemOverviewLite';

export function BlueTeamDashboard() {
  return (
    <div className="grid grid-cols-12 gap-3">
      <div className="col-span-12">
        <SystemOverviewLite />
      </div>
    </div>
  );
}
