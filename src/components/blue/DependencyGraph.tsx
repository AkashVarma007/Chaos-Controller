import { useSimulationStore } from '@/core/state';

export function DependencyGraph() {
  const edges = useSimulationStore((s) => s.dependencyEdges);
  return (
    <ul className="text-xs text-slate-300 space-y-1">
      {edges.map((e, i) => (
        <li key={i} className="font-mono">{e.from} → {e.to}</li>
      ))}
    </ul>
  );
}


