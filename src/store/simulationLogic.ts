import type { SimulationGetter, SimulationSetter, SimulationState } from './simulationStore';
import { setSafeTimeout, setSafeInterval } from '@/core/time';

// Each logic function orchestrates timed updates, logs, and gradual recovery

export function logicFlushCache(set: SimulationSetter, get: SimulationGetter) {
  const { cacheStatus } = get();
  if (cacheStatus === 'FLUSHED') return; // already flushing
  set((s) => ({ cacheStatus: 'FLUSHED', apiLatency: s.apiLatency + 120 }));
  get().addLog('Cache flushed — latency spike expected');

  const t1 = setSafeTimeout(() => {
    set((s) => ({ apiLatency: s.apiLatency + 80 }));
  }, 2000);

  const t2 = setSafeTimeout(() => {
    set({ cacheStatus: 'HEALTHY' });
    get().addLog('Cache rebuilt — latency normalizing');
  }, 5000);

  void t1; void t2;
}

export function logicTerminateNode(set: SimulationSetter, get: SimulationGetter) {
  const { nodes } = get();
  const active = nodes.find((n) => n.status === 'ACTIVE');
  if (!active) return;
  set({
    nodes: nodes.map((n) => (n.id === active.id ? { ...n, status: 'TERMINATED' } : n)),
    apiLatency: get().apiLatency + 40,
  });
  get().addLog(`Node ${active.id} terminated`);

  // replace after delay
  setSafeTimeout(() => {
    const count = get().nodes.length + 1;
    set((s) => ({
      nodes: [...s.nodes.filter((n) => n.status === 'ACTIVE'), { id: `node-${count}`, status: 'ACTIVE' }],
      apiLatency: Math.max(80, s.apiLatency - 30),
    }));
    get().addLog('Auto-scaling replaced terminated node');
  }, 4000);
}

export function logicKillDatabase(set: SimulationSetter, get: SimulationGetter) {
  const { dbStatus } = get();
  if (dbStatus === 'FAILING_OVER') return;
  set({ dbStatus: 'FAILING_OVER', systemStatus: 'DEGRADED' });
  get().addLog('Primary database killed — failing over');

  const interval = setSafeInterval(() => {
    set((s) => ({ apiLatency: s.apiLatency + 30, queueDepth: s.queueDepth + 8 }));
  }, 800);

  setSafeTimeout(() => {
    clearInterval(interval);
    set({ dbStatus: 'ONLINE', systemStatus: 'HEALTHY' });
    get().addLog('Failover complete — database online');
  }, 6000);
}

export function logicRegionOutage(set: SimulationSetter, get: SimulationGetter) {
  const { currentRegion } = get();
  const target = currentRegion === 'us-east-1' ? 'us-west-2' : 'us-east-1';
  set({ systemStatus: 'OFFLINE' });
  get().addLog(`Region outage detected in ${currentRegion}`);

  setSafeTimeout(() => {
    set({ currentRegion: target, systemStatus: 'DEGRADED' });
    get().addLog(`Routing traffic to ${target}`);
  }, 2000);

  setSafeTimeout(() => {
    set((s) => ({ systemStatus: 'HEALTHY', apiLatency: Math.max(80, s.apiLatency - 50), queueDepth: Math.max(5, s.queueDepth - 20) }));
    get().addLog('Region failover stabilized');
  }, 6000);
}

export function logicTrafficFlood(set: SimulationSetter, get: SimulationGetter) {
  const { systemStatus } = get();
  if (systemStatus !== 'HEALTHY') return; // avoid compounding disasters
  get().addLog('Incoming traffic flood — scaling up');
  set({ systemStatus: 'DEGRADED' });

  const up = setSafeInterval(() => {
    set((s) => ({
      queueDepth: Math.min(500, s.queueDepth + 15),
      apiLatency: Math.min(600, s.apiLatency + 20),
    }));
  }, 300);

  setSafeTimeout(() => {
    clearInterval(up);
    get().addLog('Autoscaler engaged — draining queues');
    const down = setSafeInterval(() => {
      set((s) => ({ queueDepth: Math.max(5, s.queueDepth - 20), apiLatency: Math.max(80, s.apiLatency - 25) }));
    }, 400);
    setSafeTimeout(() => {
      clearInterval(down);
      set({ systemStatus: 'HEALTHY' });
      get().addLog('Traffic normalized');
    }, 5000);
  }, 4000);
}

export function logicLatencyInject(set: SimulationSetter, get: SimulationGetter, severity: 'low'|'med'|'high') {
  const delta = severity === 'high' ? 200 : severity === 'med' ? 120 : 60;
  set((s) => ({ apiLatency: s.apiLatency + delta }));
  get().addLog(`Latency injected (+${delta}ms)`);
  setSafeTimeout(() => {
    set((s) => ({ apiLatency: Math.max(80, s.apiLatency - Math.round(delta * 0.7)) }));
  }, 4000);
}

export function logicNetworkPartition(set: SimulationSetter, get: SimulationGetter, severity: 'low'|'med'|'high') {
  const drop = severity === 'high' ? 300 : severity === 'med' ? 180 : 90;
  get().addLog('Network partition detected — shedding load');
  const t = setSafeInterval(() => {
    set((s) => ({ rateLimitState: { ...s.rateLimitState, droppedPerSec: s.rateLimitState.droppedPerSec + drop } }));
  }, 500);
  setSafeTimeout(() => {
    clearInterval(t);
    get().addLog('Network stabilized');
  }, 5000);
}

export function logicErrorInject(set: SimulationSetter, get: SimulationGetter, severity: 'low'|'med'|'high') {
  const inc = severity === 'high' ? 10 : severity === 'med' ? 5 : 2;
  set((s) => ({ errorRatePercent: Math.min(100, s.errorRatePercent + inc) }));
  get().addLog(`Error injection (+${inc}%)`);
  setSafeTimeout(() => {
    set((s) => ({ errorRatePercent: Math.max(0.5, s.errorRatePercent - inc) }));
  }, 6000);
}

export function logicDiskSaturation(set: SimulationSetter, get: SimulationGetter, severity: 'low'|'med'|'high') {
  const q = severity === 'high' ? 80 : severity === 'med' ? 40 : 20;
  get().addLog('Disk saturation — I/O throttling');
  const t = setSafeInterval(() => {
    set((s) => ({ queueDepth: Math.min(1000, s.queueDepth + q), apiLatency: Math.min(800, s.apiLatency + 25) }));
  }, 600);
  setSafeTimeout(() => {
    clearInterval(t);
    get().addLog('I/O normalized');
  }, 6000);
}

export function logicQueueJam(set: SimulationSetter, get: SimulationGetter, severity: 'low'|'med'|'high') {
  const jam = severity === 'high' ? 200 : severity === 'med' ? 120 : 60;
  set((s) => ({ queueDepth: Math.min(1000, s.queueDepth + jam) }));
  get().addLog(`Queue jam (+${jam})`);
  setSafeTimeout(() => {
    set((s) => ({ queueDepth: Math.max(5, s.queueDepth - Math.round(jam * 0.8)) }));
  }, 5000);
}


