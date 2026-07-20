import { useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from '@/core/animation';

type MetricWidgetProps = {
  value: number;
  format?: (v: number) => string;
};

export function MetricWidget({ value, format = (v) => String(Math.round(v)) }: MetricWidgetProps) {
  const mv = useMotionValue(value);
  const spring = useSpring(mv, { stiffness: 200, damping: 30, mass: 0.6 });
  const display = useTransform(spring, (v) => format(v));

  useEffect(() => {
    mv.set(value);
  }, [value, mv]);

  return (
    <motion.div layout className="text-2xl font-semibold tracking-tight">
      <motion.span>{display}</motion.span>
    </motion.div>
  );
}


