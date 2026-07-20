import { useMemo, useState } from 'react';
import { useSimulationStore } from '@/core/state';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export function AttackAuditPanel() {
  const audit = useSimulationStore((s) => s.auditLog);
  const exportEntry = useSimulationStore((s) => s.exportAuditEntry);
  const [user, setUser] = useState<string>('');
  const [type, setType] = useState<string>('');
  const [status, setStatus] = useState<string>('');
  const [windowSec, setWindowSec] = useState<number>(300);

  const filtered = useMemo(() => {
    const now = Date.now();
    const cutoff = now - windowSec * 1000;
    return audit.filter((e) => {
      if (e.at < cutoff) return false;
      if (user && !e.user.name.toLowerCase().includes(user.toLowerCase())) return false;
      if (type && !(e.params?.type === type || e.action.endsWith(type))) return false;
      if (status && !(e.outcome.toLowerCase().includes(status.toLowerCase()))) return false;
      return true;
    });
  }, [audit, user, type, status, windowSec]);

  return (
    <Card title="RED TEAM — Attack Audit Log">
      <div className="flex flex-wrap gap-2 text-xs mb-2">
        <input className="bg-bg/60 border border-white/10 rounded px-2 py-1" placeholder="filter user" value={user} onChange={(e) => setUser(e.target.value)} />
        <input className="bg-bg/60 border border-white/10 rounded px-2 py-1" placeholder="filter type or action" value={type} onChange={(e) => setType(e.target.value)} />
        <input className="bg-bg/60 border border-white/10 rounded px-2 py-1" placeholder="filter outcome/status" value={status} onChange={(e) => setStatus(e.target.value)} />
        <select className="bg-bg/60 border border-white/10 rounded px-2 py-1" value={windowSec} onChange={(e) => setWindowSec(Number(e.target.value))}>
          <option value={60}>1m</option>
          <option value={300}>5m</option>
          <option value={900}>15m</option>
        </select>
      </div>
      <div className="max-h-60 overflow-auto">
        <table className="w-full text-xs">
          <thead className="text-slate-400">
            <tr>
              <th className="text-left p-1">Time</th>
              <th className="text-left p-1">User</th>
              <th className="text-left p-1">Action</th>
              <th className="text-left p-1">Params</th>
              <th className="text-left p-1">Outcome</th>
              <th className="text-left p-1">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((e) => (
              <tr key={e.id}>
                <td className="p-1">{new Date(e.at).toLocaleTimeString()}</td>
                <td className="p-1">{e.user.name} ({e.user.role})</td>
                <td className="p-1">{e.action}</td>
                <td className="p-1 font-mono text-[11px]">{Object.entries(e.params || {}).map(([k,v]) => `${k}:${String(v)}`).join(' ')}</td>
                <td className="p-1">{e.outcome}</td>
                <td className="p-1">
                  <div className="flex gap-1">
                    <Button variant="secondary" disabled={!e.traceId}>View trace</Button>
                    <Button variant="secondary" onClick={() => {
                      const data = exportEntry(e.id);
                      if (data) {
                        const blob = new Blob([data], { type: 'application/json' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `${e.id}.json`;
                        a.click();
                        URL.revokeObjectURL(url);
                      }
                    }}>Export</Button>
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


