import { useSimulationStore } from '@/core/state';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export function ActiveAttacksList() {
  const attacks = useSimulationStore((s) => s.activeAttacks);
  const selected = useSimulationStore((s) => s.selectedAttackId);
  const selectAttack = useSimulationStore((s) => s.selectAttack);
  const abortAttack = useSimulationStore((s) => s.abortAttack);
  const replayAttack = useSimulationStore((s) => s.replayAttack);
  const snapshotAttack = useSimulationStore((s) => s.snapshotAttack);

  return (
    <Card title="RED TEAM — Active Attacks">
      <div className="overflow-auto">
        <table className="w-full text-xs">
          <thead className="text-slate-400">
            <tr>
              <th className="text-left p-1">ID</th>
              <th className="text-left p-1">Type</th>
              <th className="text-left p-1">Target(s)</th>
              <th className="text-left p-1">Intensity</th>
              <th className="text-left p-1">Started</th>
              <th className="text-left p-1">Status</th>
              <th className="text-left p-1">Owner</th>
              <th className="text-left p-1">Actions</th>
            </tr>
          </thead>
          <tbody>
            {attacks.map((a) => (
              <tr key={a.id} className={selected === a.id ? 'bg-white/5' : ''}>
                <td className="p-1 font-mono">{a.id}</td>
                <td className="p-1">{a.type}</td>
                <td className="p-1">{a.targets.join(', ')}</td>
                <td className="p-1">{a.intensity.toLocaleString()}</td>
                <td className="p-1">{new Date(a.startedAt).toLocaleTimeString()}</td>
                <td className="p-1">{a.status}</td>
                <td className="p-1">{a.owner}</td>
                <td className="p-1">
                  <div className="flex gap-1">
                    <Button variant="secondary" onClick={() => selectAttack(a.id)}>View</Button>
                    <Button variant="secondary" onClick={() => replayAttack(a.id)}>Replay</Button>
                    <Button variant="secondary" onClick={() => snapshotAttack(a.id)}>Snapshot</Button>
                    <Button variant="danger" onClick={() => abortAttack(a.id)}>Abort</Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}


