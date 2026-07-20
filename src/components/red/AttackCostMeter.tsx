import { useSimulationStore } from '@/core/state';
import { Card } from '@/components/ui/Card';

export function AttackCostMeter() {
  const attacks = useSimulationStore((s) => s.activeAttacks);
  const selectedId = useSimulationStore((s) => s.selectedAttackId);
  const a = attacks.find((x) => x.id === selectedId) ?? attacks[0];
  const totalInst = attacks.reduce((acc, x) => acc + x.cost.instPerHour, 0);
  const totalCum = attacks.reduce((acc, x) => acc + x.cost.cumulative, 0);
  return (
    <Card title="RED TEAM — Attack Cost">
      {a ? (
        <div className="space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-slate-400">This attack</span><span>${a.cost.instPerHour.toFixed(2)}/h · cum ${a.cost.cumulative.toFixed(2)}</span></div>
          <div className="flex justify-between"><span className="text-slate-400">Fleet</span><span>${totalInst.toFixed(2)}/h · cum ${totalCum.toFixed(2)}</span></div>
          <div className="text-[11px] text-slate-400">Breakdown: compute ${a.cost.breakdown.compute.toFixed(2)}/h, network ${a.cost.breakdown.network.toFixed(2)}/h, other ${a.cost.breakdown.other.toFixed(2)}/h</div>
        </div>
      ) : (
        <div className="text-sm text-slate-400">No active attack</div>
      )}
    </Card>
  );
}


