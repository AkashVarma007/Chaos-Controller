import { useMemo } from 'react';
import { useSimulationStore } from '@/core/state';
import { Card } from '@/components/ui/Card';

export function SessionMetadataPanel() {
  const session = useSimulationStore((s) => s.session);
  const user = useSimulationStore((s) => s.currentUser);
  const selectedAttackId = useSimulationStore((s) => s.selectedAttackId);
  const simPaused = useSimulationStore((s) => s.simulationPaused);
  const elapsed = useMemo(() => {
    if (!session) return '—';
    const ms = Date.now() - session.startedAt;
    const m = Math.floor(ms / 60000);
    const s = Math.floor((ms % 60000) / 1000);
    return `${m}m ${s}s`;
  }, [session?.startedAt, simPaused]);
  return (
    <Card title="BLUE TEAM — Session & Metadata">
      <div className="grid grid-cols-2 gap-2 text-sm">
        <div className="flex justify-between"><span className="text-slate-400">Session</span><span className="font-mono">{session?.id ?? '—'}</span></div>
        <div className="flex justify-between"><span className="text-slate-400">Elapsed</span><span>{elapsed}</span></div>
        <div className="flex justify-between"><span className="text-slate-400">User</span><span>{user.name} ({user.role})</span></div>
        <div className="flex justify-between"><span className="text-slate-400">Active attack</span><span className="font-mono">{selectedAttackId ?? '—'}</span></div>
        <div className="flex justify-between"><span className="text-slate-400">Connection</span><span className="text-emerald-400">OK</span></div>
      </div>
    </Card>
  );
}


