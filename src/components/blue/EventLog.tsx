import { AnimatePresence, motion } from '@/core/animation';
import { useSimulationStore } from '@/core/state';

export function EventLog() {
  const logs = useSimulationStore((s) => s.eventLog);

  return (
    <div className="h-40 overflow-auto pr-1">
      <ul className="space-y-1">
        <AnimatePresence initial={false}>
          {logs.map((l) => (
            <motion.li
              key={l}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              className="text-xs text-slate-300/90 font-mono"
            >
              {l}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}


