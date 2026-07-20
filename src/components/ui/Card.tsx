import { ReactNode } from 'react';
import { motion } from '@/core/animation';

type CardProps = {
  title?: string;
  right?: ReactNode;
  children: ReactNode;
};

export function Card({ title, right, children }: CardProps) {
  return (
    <motion.div layout className="rounded-lg border border-white/10 bg-bg-elevated shadow-sm shadow-black/10">
      {(title || right) && (
        <div className="flex items-center justify-between px-4 py-2 border-b border-white/10">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">{title}</h3>
          <div>{right}</div>
        </div>
      )}
      <div className="p-4">{children}</div>
    </motion.div>
  );
}


