import { useSimulationStore } from '@/core/state';
import { AnimatePresence, motion } from '@/core/animation';

export function TracingTimeline() {
  const spans = useSimulationStore((s) => s.tracingSpans).slice(-12);
  return (
    <ul className="space-y-1">
      <AnimatePresence initial={false}>
        {spans.map((sp) => (
          <motion.li key={sp.id} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }} className="text-xs">
            <span className="font-mono text-slate-300">{sp.service}</span>
            <span className={sp.error ? 'text-rose-400 ml-2' : 'text-emerald-400 ml-2'}>
              {sp.durationMs} ms {sp.error ? 'error' : 'ok'}
            </span>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}


