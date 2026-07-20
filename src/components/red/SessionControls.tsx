import { useState } from 'react';
import { useSimulationStore } from '@/core/state';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export function SessionControls() {
  const session = useSimulationStore((s) => s.session);
  const createSession = useSimulationStore((s) => s.createSession);
  const joinSession = useSimulationStore((s) => s.joinSession);
  const endSession = useSimulationStore((s) => s.endSession);
  const user = useSimulationStore((s) => s.currentUser);
  const [ttl, setTtl] = useState(30);
  const [isolated, setIsolated] = useState(false);
  const [joinId, setJoinId] = useState('');

  return (
    <Card title="RED TEAM — Session">
      {session ? (
        <div className="space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-slate-400">Session ID</span><span className="font-mono">{session.id}</span></div>
          <div className="flex justify-between"><span className="text-slate-400">Owner</span><span>{session.owner}</span></div>
          <div className="flex justify-between"><span className="text-slate-400">Started</span><span>{new Date(session.startedAt).toLocaleTimeString()}</span></div>
          <div className="flex justify-between"><span className="text-slate-400">TTL</span><span>{Math.round(session.ttlMs/60000)}m</span></div>
          <div className="flex justify-between"><span className="text-slate-400">Isolation</span><span className={session.isolated ? 'text-amber-400' : 'text-slate-300'}>{session.isolated ? 'Isolated' : 'Shared'}</span></div>
          <Button variant="secondary" onClick={() => endSession()}>End Session (persist logs)</Button>
        </div>
      ) : (
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <Button onClick={() => createSession(user.name, ttl * 60_000, isolated)}>Create New Session</Button>
            <input className="bg-bg/60 border border-white/10 rounded px-2 py-1 text-sm w-20" type="number" value={ttl} onChange={(e) => setTtl(Number(e.target.value))} /> min
            <label className="inline-flex items-center gap-1 text-xs"><input type="checkbox" checked={isolated} onChange={(e) => setIsolated(e.target.checked)} /> isolated</label>
          </div>
          <div className="flex items-center gap-2">
            <input className="bg-bg/60 border border-white/10 rounded px-2 py-1 text-sm" placeholder="Session ID" value={joinId} onChange={(e) => setJoinId(e.target.value)} />
            <Button variant="secondary" onClick={() => joinSession(joinId)} disabled={!joinId}>Join Session</Button>
          </div>
        </div>
      )}
    </Card>
  );
}


