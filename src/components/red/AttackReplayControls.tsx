import { useState } from 'react';
import { useSimulationStore } from '@/core/state';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export function AttackReplayControls() {
  const attacks = useSimulationStore((s) => s.activeAttacks);
  const selected = useSimulationStore((s) => s.selectedAttackId);
  const replayAttack = useSimulationStore((s) => s.replayAttack);
  const a = attacks.find((x) => x.id === selected) ?? attacks[0];
  const [speed, setSpeed] = useState(1);
  const [cursor, setCursor] = useState(0);

  return (
    <Card title="RED TEAM — Replay Controls">
      {a ? (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Button variant="secondary">⏮</Button>
            <Button variant="secondary">⏯</Button>
            <Button variant="secondary">⏭</Button>
            <select className="bg-bg/60 border border-white/10 rounded px-2 py-1 text-sm" value={speed} onChange={(e) => setSpeed(Number(e.target.value))}>
              <option value={0.5}>x0.5</option>
              <option value={1}>x1</option>
              <option value={2}>x2</option>
              <option value={4}>x4</option>
            </select>
            <div className="ml-auto">
              <Button onClick={() => replayAttack(a.id)}>Export/Replay JSON</Button>
            </div>
          </div>
          <input type="range" min={0} max={Math.max(0, a?.stats.series.length - 1)} value={cursor} onChange={(e) => setCursor(Number(e.target.value))} />
          <div className="text-[11px] text-slate-500">Markers at major events (coming soon)</div>
        </div>
      ) : (
        <div className="text-sm text-slate-400">No active attack</div>
      )}
    </Card>
  );
}


