export type FlagsPort = {
  isEnabled(name: string, context?: Record<string, unknown>): boolean;
  setRollout(name: string, percent: number): void;
  getRollout(name: string): number;
  all(): Record<string, number>;
};


