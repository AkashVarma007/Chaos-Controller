import { AnimatePresence, motion } from '@/core/animation';
import { useSimulationStore } from '@/core/state';
import { Button } from '@/components/ui/Button';
import { useMemo } from 'react';
import { ChartWidget } from '@/components/common/ChartWidget';

export function NodeHealth() {
  const nodes = useSimulationStore((s) => s.nodes);
  const stats = useSimulationStore((s) => s.nodeStats);
  const drain = useSimulationStore((s) => s.handleDrainNode);
  const recreate = useSimulationStore((s) => s.handleRecreateNode);
  return (
    <ul className="space-y-2 max-h-64 overflow-auto pr-1">
      <AnimatePresence initial={false}>
        {nodes.map((n) => {
          const st = stats[n.id] ?? { cpuPercent: 0, memPercent: 0, restarts: 0, region: 'us-east-1' as const };
          return (
            <motion.li
              key={n.id}
              layout
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              className="rounded-md border border-white/10 bg-slate-900/40 px-3 py-2"
            >
              <div className="flex items-center justify-between">
                <div className="text-sm font-mono text-slate-300">{n.id}</div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">{st.region}</span>
                  <span className={n.status === 'ACTIVE' ? 'text-emerald-400 text-xs' : 'text-rose-400 text-xs'}>
                    {n.status === 'ACTIVE' ? 'Healthy' : 'Terminated'}
                  </span>
                </div>
              </div>
              <div className="mt-1 grid grid-cols-4 gap-2 text-xs">
                <div>CPU: <span className="font-mono">{st.cpuPercent}%</span></div>
                <div>Mem: <span className="font-mono">{st.memPercent}%</span></div>
                <div>Restarts: <span className="font-mono">{st.restarts}</span></div>
                <div className="text-right">
                  <Button variant="secondary" onClick={() => drain(n.id)} disabled={n.status !== 'ACTIVE'}>Drain</Button>
                  <Button className="ml-1" onClick={() => recreate(n.id)}>Recreate</Button>
                </div>
              </div>
              <div className="mt-2 h-[60px]">
                <NodeSpark nodeId={n.id} value={st.cpuPercent} />
              </div>
              <div className="mt-1 text-[11px] text-slate-500">Logs/SSH: simulated (see Event Log)</div>
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ul>
  );
}

function NodeSpark(props: { nodeId: string; value: number }) {
  const data = useMemo(() => {
    const now = Date.now();
    const points = 30;
    const arr = [];
    for (let i = points - 1; i >= 0; i--) {
      const t = now - i * 2000;
      const v = Math.max(0, Math.min(100, props.value + Math.round((Math.random() - 0.5) * 10)));
      arr.push({ time: t, v });
    }
    return arr;
  }, [props.nodeId, props.value]);
  return <ChartWidget data={data} xKey="time" yKey="v" color="#94a3b8" />;
}


