import { motion, type HTMLMotionProps } from '@/core/animation';
import { clsx } from 'clsx';

type ButtonProps = HTMLMotionProps<'button'> & {
  variant?: 'primary' | 'danger' | 'secondary';
};

export function Button({ className, variant = 'primary', disabled, ...props }: ButtonProps) {
  return (
    <motion.button
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      className={clsx(
        'w-full rounded-md px-3 py-1.5 text-sm font-medium border transition-colors',
        disabled && 'opacity-50 cursor-not-allowed',
        variant === 'primary' && 'bg-emerald-600 hover:bg-emerald-500 border-emerald-500 text-white',
        variant === 'secondary' && 'bg-slate-700 hover:bg-slate-600 border-slate-600 text-white',
        variant === 'danger' && 'bg-rose-600 hover:bg-rose-500 border-rose-500 text-white',
        className
      )}
      disabled={disabled}
      {...props}
    />
  );
}


