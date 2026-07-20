export type ObservabilityPort = {
  log: (message: string, context?: Record<string, unknown>) => void;
  metric: (name: string, value: number, tags?: Record<string, string>) => void;
  trace: (span: { name: string; durationMs: number; error?: boolean }) => void;
};


