import { api } from "encore.dev/api";

// ---- Types -----------------------------------------------------------------

export interface TimePoint {
  time: number; // unix ms
  value: number;
}

export type SystemStatus = "HEALTHY" | "DEGRADED" | "OFFLINE";

// Lite snapshot for initial phase: only server-side metrics, no AWS yet.
export interface BlueSnapshotLite {
  systemStatus: SystemStatus;
  currentRps: number;
  errorRatePercent: number;
  avgLatencyMs: number;
  totalRequests: number;
  totalErrors: number;
  currentRegion: string;
  bootStartedAt: number;
}

export interface BlueHistoryLite {
  latency: TimePoint[];
  rps: TimePoint[];
  errorRate: TimePoint[];
}

interface RawEvent {
  time: number;
  path: string;
  method: string;
  durationMs: number;
  ok: boolean;
}

// ---- In-memory state & helpers ---------------------------------------------

const EVENTS_CAPACITY = 1000;
const HISTORY_CAPACITY = 300;
const AGG_WINDOW_MS = 60_000; // last 60s

const snapshot: BlueSnapshotLite = {
  systemStatus: "HEALTHY",
  currentRps: 0,
  errorRatePercent: 0,
  avgLatencyMs: 0,
  totalRequests: 0,
  totalErrors: 0,
  currentRegion: "us-east-1",
  bootStartedAt: Date.now(),
};

const history: BlueHistoryLite = {
  latency: [],
  rps: [],
  errorRate: [],
};

let events: RawEvent[] = [];

function pushCapped<T>(arr: T[], value: T, capacity: number): T[] {
  const next = [...arr, value];
  if (next.length > capacity) next.shift();
  return next;
}

export function recordRequest(path: string, method: string, startedAt: number, ok: boolean) {
  const finishedAt = Date.now();
  const durationMs = finishedAt - startedAt;

  const ev: RawEvent = {
    time: finishedAt,
    path,
    method,
    durationMs,
    ok,
  };

  events = pushCapped(events, ev, EVENTS_CAPACITY);
  history.latency = pushCapped(history.latency, { time: finishedAt, value: durationMs }, HISTORY_CAPACITY);

  snapshot.totalRequests += 1;
  if (!ok) snapshot.totalErrors += 1;
}

function recomputeAggregates() {
  const now = Date.now();
  const windowStart = now - AGG_WINDOW_MS;
  const windowEvents = events.filter((e) => e.time >= windowStart);

  const n = windowEvents.length;
  if (n === 0) {
    snapshot.currentRps = 0;
    snapshot.errorRatePercent = 0;
    snapshot.avgLatencyMs = 0;
  } else {
    const errors = windowEvents.filter((e) => !e.ok).length;
    const totalLatency = windowEvents.reduce((sum, e) => sum + e.durationMs, 0);

    snapshot.currentRps = +(n / (AGG_WINDOW_MS / 1000)).toFixed(2);
    snapshot.errorRatePercent = +((errors / n) * 100).toFixed(2);
    snapshot.avgLatencyMs = +(totalLatency / n).toFixed(2);
  }

  // Derive simple system status from error rate and latency.
  if (snapshot.errorRatePercent > 20 || snapshot.avgLatencyMs > 3000) {
    snapshot.systemStatus = "OFFLINE";
  } else if (snapshot.errorRatePercent > 5 || snapshot.avgLatencyMs > 800) {
    snapshot.systemStatus = "DEGRADED";
  } else {
    snapshot.systemStatus = "HEALTHY";
  }

  history.rps = pushCapped(history.rps, { time: now, value: snapshot.currentRps }, HISTORY_CAPACITY);
  history.errorRate = pushCapped(history.errorRate, { time: now, value: snapshot.errorRatePercent }, HISTORY_CAPACITY);
}

// Background aggregation loop
setInterval(recomputeAggregates, 5000);

// ---- Encore APIs -----------------------------------------------------------

export const getBlueSnapshot = api(
  { method: "GET", path: "/metrics/blue/snapshot", expose: true },
  async (): Promise<BlueSnapshotLite> => {
    return snapshot;
  },
);

export const getBlueHistory = api(
  { method: "GET", path: "/metrics/blue/history", expose: true },
  async (): Promise<BlueHistoryLite> => {
    return history;
  },
);



