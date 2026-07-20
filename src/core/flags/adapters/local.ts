import type { FlagsPort } from '../port';

const flags: Record<string, number> = {};

export const createLocalFlags = (): FlagsPort => ({
  isEnabled(name: string) {
    const p = flags[name] ?? 0;
    return Math.random() * 100 < p;
  },
  setRollout(name: string, percent: number) {
    flags[name] = Math.max(0, Math.min(100, percent));
  },
  getRollout(name: string) {
    return flags[name] ?? 0;
  },
  all() {
    return { ...flags };
  },
});


