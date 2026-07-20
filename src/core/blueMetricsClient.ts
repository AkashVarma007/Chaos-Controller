const BASE = import.meta.env.VITE_METRICS_API_BASE ?? "http://localhost:4000";

export type BlueSnapshotLite = {
  systemStatus: "HEALTHY" | "DEGRADED" | "OFFLINE";
  currentRps: number;
  errorRatePercent: number;
  avgLatencyMs: number;
  totalRequests: number;
  totalErrors: number;
  currentRegion: string;
  bootStartedAt: number;
};

export async function fetchBlueSnapshot(): Promise<BlueSnapshotLite> {
  const res = await fetch(`${BASE}/metrics/blue/snapshot`);
  if (!res.ok) {
    throw new Error(`Failed to fetch snapshot (${res.status})`);
  }
  return res.json();
}
