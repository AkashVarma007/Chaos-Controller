import { create } from 'zustand';
import type { StoreApi } from 'zustand';
import { timestamp } from '@/lib/utils';
import { setSafeInterval, setSafeTimeout, now } from '@/core/time';
import { random } from '@/core/rng';
import {
  logicFlushCache,
  logicKillDatabase,
  logicRegionOutage,
  logicTerminateNode,
  logicTrafficFlood,
  logicLatencyInject,
  logicNetworkPartition,
  logicErrorInject,
  logicDiskSaturation,
  logicQueueJam,
} from './simulationLogic';
import type { Scenario } from './scenarios';
import { scenarios } from './scenarios';
import { createStorage } from '@/core/storage';

export type SystemStatus = 'HEALTHY' | 'DEGRADED' | 'OFFLINE';
export type Region = 'us-east-1' | 'us-west-2';
export type DbStatus = 'ONLINE' | 'FAILING_OVER';
export type CacheStatus = 'HEALTHY' | 'FLUSHED';
export type NodeStatus = 'ACTIVE' | 'TERMINATED';

export type NodeInfo = { id: string; status: NodeStatus };
export type NodeStat = { cpuPercent: number; memPercent: number; restarts: number; region: Region };

type HistoryPoint = { time: number; latency?: number; depth?: number };

export type AttackStatus = 'RUNNING' | 'PAUSED' | 'COMPLETED' | 'ABORTED';
export type AttackSeriesPoint = { time: number; sent: number; allowed: number; dropped: number };
export type AttackRecord = {
  id: string;
  type: 'TRAFFIC_FLOOD' | 'DB_FAILOVER' | 'REGION_OUTAGE' | 'CACHE_STAMPEDE';
  targets: string[];
  intensity: number;
  startedAt: number;
  status: AttackStatus;
  owner: string;
  stats: {
    sentTotal: number;
    succeededTotal: number;
    droppedTotal: number;
    retriesTotal: number;
    currentRps: number;
    series: AttackSeriesPoint[];
    peak: { rps: number; at: number };
  };
  geoHeat: Record<string, number>;
  cost: { instPerHour: number; cumulative: number; breakdown: { compute: number; network: number; other: number } };
};

export type AttackEvent = { id: string; attackId?: string; at: number; kind: string; label: string };

export type UserRole = 'viewer' | 'operator' | 'admin';
export type CurrentUser = { id: string; name: string; role: UserRole };
export type SessionInfo = { id: string; owner: string; startedAt: number; ttlMs: number; isolated: boolean };
export type AuditEntry = {
  id: string;
  at: number;
  user: { id: string; name: string; role: UserRole };
  action: string;
  params: Record<string, unknown>;
  outcome: string;
  attackId?: string;
  traceId?: string;
};

export type SimulationState = {
  systemStatus: SystemStatus;
  currentRegion: Region;
  dbStatus: DbStatus;
  cacheStatus: CacheStatus;
  nodes: NodeInfo[];
  nodeStats: Record<string, NodeStat>;
  apiLatency: number;
  queueDepth: number;
  eventLog: string[];
  latencyHistory: Array<{ time: number; latency: number }>;
  queueHistory: Array<{ time: number; depth: number }>;
  rateLimitHistory: Array<{ time: number; allowed: number; dropped: number }>;
  autoscalingHistory: Array<{ time: number; desired: number; actual: number }>;
  errorRateHistory: Array<{ time: number; errorRate: number }>;
  // advanced metrics
  circuitBreaker: 'CLOSED' | 'OPEN' | 'HALF_OPEN';
  errorRatePercent: number;
  errorBudgetRemaining: number; // 0..100
  sloTargets: { availabilityPercent: number };
  replicationLagMs: number;
  bootStartedAt: number;
  currentRps: number;
  rateLimit: { perSecond: number; burst: number };
  rateLimitState: { tokens: number; droppedPerSec: number };
  rateLimitTotals: { dropped: number };
  rateLimitAuto: boolean;
  cacheHitRatio: number; // 0..100
  cacheAvgLatencyMs: number;
  cacheTTLSeconds: number;
  dlqDepth: number;
  consumersPaused: boolean;
  consumerCount: number;
  readWriteMode: 'rw' | 'ro';
  lastFailoverAt: number | null;
  dnsHealth: 'OK' | 'DEGRADED' | 'FAIL';
  routingPolicy: 'latency' | 'geo' | 'weighted';
  autoscaling: { policy: 'HPA' | 'TARGET' | 'STEP'; desired: number; actual: number; targetQueueDepth: number };
  scaleEvents: Array<{ at: number; direction: 'up' | 'down'; reason: string }>;
  featureFlags: Record<string, number>; // name -> rollout %
  deployment: { strategy: 'canary' | 'blueGreen' | null; progress: number };
  tracingSpans: Array<{ id: string; service: string; durationMs: number; error: boolean; startedAt: number }>;
  bulkheads: Array<{ name: string; capacity: number; used: number }>;
  dependencyEdges: Array<{ from: string; to: string }>;
  compliance: { residencyLock: boolean };
  configDriftDetected: boolean;
  brownoutLevel: 0 | 1 | 2 | 3;
  estimatedHourlyCost: number; // simple cost model
  baselineEstimatedHourlyCost: number;
  simulationPaused: boolean;
  destructiveMode: 'real' | 'demo';
  // red team attacks
  activeAttacks: AttackRecord[];
  selectedAttackId: string | null;
  attackEvents: AttackEvent[];
  // RBAC / session / audit
  currentUser: CurrentUser;
  session: SessionInfo | null;
  auditLog: AuditEntry[];
  setUserRole: (role: UserRole) => void;
  hasPermission: (action: string) => boolean;
  createSession: (owner: string, ttlMs: number, isolated: boolean) => void;
  joinSession: (id: string) => void;
  endSession: () => void;
  logAudit: (entry: Omit<AuditEntry, 'id' | 'at' | 'user'>) => void;
  exportAuditEntry: (id: string) => string | null;
  exportSession: () => string;
  createAttack: (payload: { type: AttackRecord['type']; targets: string[]; intensity: number; owner?: string }) => string;
  updateAttackStats: (id: string, delta: { sent: number; allowed: number; dropped: number; currentRps: number }) => void;
  pauseAttack: (id: string) => void;
  resumeAttack: (id: string) => void;
  abortAttack: (id: string) => void;
  completeAttack: (id: string) => void;
  snapshotAttack: (id: string) => any;
  replayAttack: (id: string) => void;
  selectAttack: (id: string | null) => void;
  // actions
  addLog: (message: string) => void;
  startSimulationTick: () => () => void;
  reset: () => void;
  handleFlushCache: () => void;
  handleTerminateNode: () => void;
  handleKillDatabase: () => void;
  handleRegionOutage: () => void;
  handleTrafficFlood: () => void;
  handleLatencyInject: (severity: 'low'|'med'|'high') => void;
  handleNetworkPartition: (severity: 'low'|'med'|'high') => void;
  handleErrorInject: (severity: 'low'|'med'|'high') => void;
  handleDiskSaturation: (severity: 'low'|'med'|'high') => void;
  handleQueueJam: (severity: 'low'|'med'|'high') => void;
  // system controls
  setRateLimitAuto: (enabled: boolean) => void;
  resetRateLimitCounters: () => void;
  setAutoscalingTargetQueue: (target: number) => void;
  forceScaleUp: () => void;
  forceScaleDown: () => void;
  handleDrainNode: (nodeId: string) => void;
  handleRecreateNode: (nodeId: string) => void;
  pauseConsumers: (paused: boolean) => void;
  increaseConsumerConcurrency: (delta: number) => void;
  purgeDLQ: () => void;
  toggleReadWriteMode: () => void;
  forceDnsFailover: () => void;
  toggleRoutingPolicy: () => void;
  warmUpCache: () => void;
  setCacheTTL: (ttl: number) => void;
  setSimulationPaused: (paused: boolean) => void;
  setDestructiveMode: (mode: 'real' | 'demo') => void;
  // advanced actions
  tripCircuitBreaker: (state: 'CLOSED' | 'OPEN' | 'HALF_OPEN') => void;
  setBrownoutLevel: (level: 0 | 1 | 2 | 3) => void;
  setRateLimit: (cfg: { perSecond: number; burst: number }) => void;
  simulatePoisonMessages: (count: number) => void;
  reprocessDLQ: (count: number) => void;
  setFeatureFlag: (name: string, percent: number) => void;
  startDeployment: (opts: { strategy: 'canary' | 'blueGreen' }) => void;
  finishDeployment: () => void;
  // scenario engine
  scenarios: Scenario[];
  addScenario: (sc: Scenario) => void;
  updateScenario: (id: string, sc: Partial<Scenario>) => void;
  duplicateScenario: (id: string) => void;
  deleteScenario: (id: string) => void;
  runScenario: (id: string) => void;
  stopScenario: () => void;
  currentScenarioId: string | null;
  scenarioStartedAt: number | null;
};

const initialNodes: NodeInfo[] = Array.from({ length: 6 }).map((_, i) => ({
  id: `node-${i + 1}`,
  status: 'ACTIVE',
}));
const initialNodeStats: Record<string, NodeStat> = Object.fromEntries(
  initialNodes.map((n, i) => [
    n.id,
    { cpuPercent: 25 + (i * 7) % 30, memPercent: 35 + (i * 11) % 40, restarts: 0, region: (i % 2 === 0 ? 'us-east-1' : 'us-west-2') },
  ])
);

const flagsStorage = createStorage('featureFlags');
const rateLimitStorage = createStorage('rateLimit');

const initialState: Omit<
  SimulationState,
  | 'addLog'
  | 'startSimulationTick'
  | 'reset'
  | 'handleFlushCache'
  | 'handleTerminateNode'
  | 'handleKillDatabase'
  | 'handleRegionOutage'
  | 'handleTrafficFlood'
  | 'handleLatencyInject'
  | 'handleNetworkPartition'
  | 'handleErrorInject'
  | 'handleDiskSaturation'
  | 'handleQueueJam'
  | 'tripCircuitBreaker'
  | 'setBrownoutLevel'
  | 'setRateLimit'
  | 'simulatePoisonMessages'
  | 'reprocessDLQ'
  | 'setFeatureFlag'
  | 'startDeployment'
  | 'finishDeployment'
  | 'scenarios'
  | 'addScenario'
  | 'updateScenario'
  | 'duplicateScenario'
  | 'deleteScenario'
  | 'runScenario'
  | 'stopScenario'
  | 'currentScenarioId'
  | 'scenarioStartedAt'
  | 'createAttack'
  | 'updateAttackStats'
  | 'pauseAttack'
  | 'resumeAttack'
  | 'abortAttack'
  | 'completeAttack'
  | 'snapshotAttack'
  | 'replayAttack'
  | 'selectAttack'
  | 'setUserRole'
  | 'hasPermission'
  | 'createSession'
  | 'joinSession'
  | 'endSession'
  | 'logAudit'
  | 'exportAuditEntry'
  | 'setRateLimitAuto'
  | 'resetRateLimitCounters'
  | 'setAutoscalingTargetQueue'
  | 'forceScaleUp'
  | 'forceScaleDown'
  | 'handleDrainNode'
  | 'handleRecreateNode'
  | 'pauseConsumers'
  | 'increaseConsumerConcurrency'
  | 'purgeDLQ'
  | 'toggleReadWriteMode'
  | 'forceDnsFailover'
  | 'toggleRoutingPolicy'
  | 'warmUpCache'
  | 'setCacheTTL'
  | 'exportSession'
  | 'setSimulationPaused'
  | 'setDestructiveMode'
> = {
  systemStatus: 'HEALTHY',
  currentRegion: 'us-east-1',
  dbStatus: 'ONLINE',
  cacheStatus: 'HEALTHY',
  nodes: initialNodes,
  nodeStats: initialNodeStats,
  bootStartedAt: now(),
  currentRps: 0,
  apiLatency: 120,
  queueDepth: 10,
  eventLog: [`${timestamp()} — System booted in HEALTHY state`],
  activeAttacks: [],
  selectedAttackId: null,
  attackEvents: [],
  currentUser: { id: 'u-1', name: 'you', role: 'operator' },
  session: null,
  auditLog: [],
  latencyHistory: [],
  queueHistory: [],
  rateLimitHistory: [],
  autoscalingHistory: [],
  errorRateHistory: [],
  circuitBreaker: 'CLOSED',
  errorRatePercent: 0.5,
  errorBudgetRemaining: 100,
  sloTargets: { availabilityPercent: 99.9 },
  replicationLagMs: 20,
  rateLimit: rateLimitStorage.readEntry<{ perSecond: number; burst: number }>('limit') ?? { perSecond: 200, burst: 400 },
  rateLimitState: { tokens: 400, droppedPerSec: 0 },
  rateLimitTotals: { dropped: 0 },
  rateLimitAuto: false,
  cacheHitRatio: 85,
  cacheAvgLatencyMs: 8,
  cacheTTLSeconds: 300,
  dlqDepth: 0,
  consumersPaused: false,
  consumerCount: 6,
  readWriteMode: 'rw',
  lastFailoverAt: null,
  dnsHealth: 'OK',
  routingPolicy: 'latency',
  autoscaling: { policy: 'TARGET', desired: 6, actual: 6, targetQueueDepth: 50 },
  scaleEvents: [],
  featureFlags: flagsStorage.readEntry<Record<string, number>>('flags') ?? {},
  deployment: { strategy: null, progress: 0 },
  tracingSpans: [],
  bulkheads: [
    { name: 'orders', capacity: 100, used: 20 },
    { name: 'payments', capacity: 60, used: 15 },
  ],
  dependencyEdges: [
    { from: 'web', to: 'api' },
    { from: 'api', to: 'db' },
    { from: 'api', to: 'cache' },
    { from: 'api', to: 'queue' },
  ],
  compliance: { residencyLock: false },
  configDriftDetected: false,
  brownoutLevel: 0,
  estimatedHourlyCost: 12.5,
  baselineEstimatedHourlyCost: 12.5,
  simulationPaused: false,
  destructiveMode: 'real',
};

export const useSimulationStore = create<SimulationState>((set, get) => ({
  ...initialState,
  scenarios,
  currentScenarioId: null,
  scenarioStartedAt: null,

  // RBAC / session / audit
  setUserRole: (role) => set((s) => ({ currentUser: { ...s.currentUser, role } })),
  hasPermission: (action) => {
    const roleOrder: Record<UserRole, number> = { viewer: 0, operator: 1, admin: 2 };
    const required: Record<string, UserRole> = {
      'attack.abort': 'operator',
      'attack.create': 'operator',
      'attack.pause': 'operator',
      'attack.resume': 'operator',
      'system.kill-db': 'admin',
      'system.region-outage': 'admin',
      'system.terminate-node': 'operator',
      'system.network-partition': 'admin',
      'system.disk-saturation': 'admin',
      'preset.delete': 'operator',
    };
    const need = required[action] ?? 'viewer';
    return roleOrder[get().currentUser.role] >= roleOrder[need];
  },
  createSession: (owner, ttlMs, isolated) => {
    const id = `sess-${Math.random().toString(36).slice(2, 8)}`;
    set({ session: { id, owner, startedAt: now(), ttlMs, isolated } });
  },
  joinSession: (id) => {
    const sess = get().session;
    if (sess && sess.id === id) return;
    set({ session: { id, owner: 'shared', startedAt: now(), ttlMs: 30 * 60_000, isolated: false } });
  },
  endSession: () => {
    const sess = get().session;
    if (!sess) return;
    // persist audit to localStorage
    try {
      const key = `audit:${sess.id}`;
      const data = JSON.stringify(get().auditLog);
      localStorage.setItem(key, data);
    } catch {}
    set({ session: null });
  },
  logAudit: (entry) => {
    const full: AuditEntry = {
      id: `aud-${Math.random().toString(36).slice(2, 9)}`,
      at: now(),
      user: get().currentUser,
      ...entry,
    };
    set((s) => ({ auditLog: [full, ...s.auditLog].slice(0, 500) }));
  },
  exportAuditEntry: (id) => {
    const e = get().auditLog.find((x) => x.id === id);
    if (!e) return null;
    return JSON.stringify(e, null, 2);
  },
  exportSession: () => {
    const s = get();
    const payload = {
      at: now(),
      user: s.currentUser,
      session: s.session,
      metrics: {
        latencyHistory: s.latencyHistory,
        queueHistory: s.queueHistory,
        rateLimitHistory: s.rateLimitHistory,
        autoscalingHistory: s.autoscalingHistory,
        errorRateHistory: s.errorRateHistory,
      },
      events: s.attackEvents,
      audit: s.auditLog,
    };
    return JSON.stringify(payload);
  },

  // red team attacks
  createAttack: ({ type, targets, intensity, owner }) => {
    const id = `atk-${Math.random().toString(36).slice(2, 8)}`;
    const startedAt = now();
    const record: AttackRecord = {
      id,
      type,
      targets,
      intensity,
      startedAt,
      status: 'RUNNING',
      owner: owner ?? 'red-team',
      stats: {
        sentTotal: 0,
        succeededTotal: 0,
        droppedTotal: 0,
        retriesTotal: 0,
        currentRps: 0,
        series: [],
        peak: { rps: 0, at: startedAt },
      },
      geoHeat: {},
      cost: { instPerHour: 0, cumulative: 0, breakdown: { compute: 0, network: 0, other: 0 } },
    };
    set((s) => ({ activeAttacks: [record, ...s.activeAttacks], selectedAttackId: id, attackEvents: [{ id: `ev-${id}-start`, attackId: id, at: startedAt, kind: 'start', label: `Attack ${type} started` }, ...s.attackEvents].slice(0, 200) }));
    get().logAudit({ action: 'attack.create', params: { id, type, targets, intensity }, outcome: 'started', attackId: id });
    return id;
  },
  updateAttackStats: (id, delta) => {
    set((s) => {
      const attacks = s.activeAttacks.map((a) => {
        if (a.id !== id || a.status !== 'RUNNING') return a;
        const sentTotal = a.stats.sentTotal + delta.sent;
        const droppedTotal = a.stats.droppedTotal + delta.dropped;
        const succeededTotal = a.stats.succeededTotal + (delta.allowed);
        const currentRps = delta.currentRps;
        const point = { time: now(), sent: delta.sent, allowed: delta.allowed, dropped: delta.dropped };
        const series = [...a.stats.series, point].slice(-120);
        const peak = currentRps > a.stats.peak.rps ? { rps: currentRps, at: point.time } : a.stats.peak;
        // simple per-attack cost model
        const instPerHour = Math.max(0, 0.0005 * currentRps + 0.001 * delta.allowed + 0.0002 * delta.dropped) * 3600;
        const cumulative = a.cost.cumulative + (instPerHour / 3600);
        const breakdown = { compute: instPerHour * 0.6, network: instPerHour * 0.3, other: instPerHour * 0.1 };
        return { ...a, stats: { ...a.stats, sentTotal, droppedTotal, succeededTotal, currentRps, series, peak }, cost: { instPerHour, cumulative, breakdown } };
      });
      return { activeAttacks: attacks };
    });
  },
  pauseAttack: (id) => {
    const t = now();
    set((s) => ({ activeAttacks: s.activeAttacks.map((a) => (a.id === id ? { ...a, status: 'PAUSED' } : a)), attackEvents: [{ id: `ev-${id}-pause`, attackId: id, at: t, kind: 'pause', label: 'Paused' }, ...s.attackEvents].slice(0, 200) }));
    get().logAudit({ action: 'attack.pause', params: { id }, outcome: 'paused', attackId: id });
  },
  resumeAttack: (id) => {
    const t = now();
    set((s) => ({ activeAttacks: s.activeAttacks.map((a) => (a.id === id ? { ...a, status: 'RUNNING' } : a)), attackEvents: [{ id: `ev-${id}-resume`, attackId: id, at: t, kind: 'resume', label: 'Resumed' }, ...s.attackEvents].slice(0, 200) }));
    get().logAudit({ action: 'attack.resume', params: { id }, outcome: 'running', attackId: id });
  },
  abortAttack: (id) => {
    const t = now();
    set((s) => ({ activeAttacks: s.activeAttacks.map((a) => (a.id === id ? { ...a, status: 'ABORTED' } : a)), attackEvents: [{ id: `ev-${id}-abort`, attackId: id, at: t, kind: 'abort', label: 'Aborted' }, ...s.attackEvents].slice(0, 200) }));
    get().logAudit({ action: 'attack.abort', params: { id }, outcome: 'aborted', attackId: id });
  },
  completeAttack: (id) => {
    const t = now();
    set((s) => ({ activeAttacks: s.activeAttacks.map((a) => (a.id === id ? { ...a, status: 'COMPLETED' } : a)), attackEvents: [{ id: `ev-${id}-complete`, attackId: id, at: t, kind: 'complete', label: 'Completed' }, ...s.attackEvents].slice(0, 200) }));
    get().logAudit({ action: 'attack.complete', params: { id }, outcome: 'completed', attackId: id });
  },
  snapshotAttack: (id) => {
    const a = get().activeAttacks.find((x) => x.id === id);
    if (!a) return null;
    const snapshot = { ...a, takenAt: now() };
    get().addLog(`Snapshot taken for ${id}`);
    get().logAudit({ action: 'attack.snapshot', params: { id }, outcome: 'snapshot' });
    return snapshot;
  },
  replayAttack: (id) => {
    const a = get().activeAttacks.find((x) => x.id === id);
    if (!a) return;
    const newId = get().createAttack({ type: a.type, targets: a.targets, intensity: a.intensity, owner: 'replay' });
    get().addLog(`Replay scheduled from ${id} -> ${newId}`);
    get().logAudit({ action: 'attack.replay', params: { id, newId }, outcome: 'scheduled', attackId: newId });
  },
  selectAttack: (id) => set({ selectedAttackId: id }),

  addLog: (message: string) => {
    set((s) => ({ eventLog: [`${timestamp()} — ${message}`, ...s.eventLog].slice(0, 200) }));
  },

  startSimulationTick: () => {
    // periodic background sampling; influenced by current apiLatency/queueDepth
    const interval = setSafeInterval(() => {
      const tnow = now();
      const s = get();
      if (s.simulationPaused) return;

      // histories
      const nextLatencyHistory = [...s.latencyHistory, { time: tnow, latency: s.apiLatency }].slice(-90);
      const nextQueueHistory = [...s.queueHistory, { time: tnow, depth: s.queueDepth }].slice(-90);

      // baseline drift toward healthy
      let nextApiLatency = s.apiLatency;
      let nextQueueDepth = s.queueDepth;
      if (s.systemStatus === 'HEALTHY') {
        nextApiLatency = Math.max(60, nextApiLatency - 2);
        nextQueueDepth = Math.max(5, Math.round(nextQueueDepth - 1));
      }

      // rate limiter token bucket simulation
      const refill = s.rateLimit.perSecond / 2; // twice per sec approx
      const tokens = Math.min(s.rateLimit.burst, s.rateLimitState.tokens + refill);
      const incoming = 150 + Math.max(0, Math.round(random() * 100 - 50));
      let allowed = incoming;
      let dropped = 0;
      if (tokens < incoming) {
        dropped = incoming - tokens;
        allowed = tokens;
      }
      const nextTokens = Math.max(0, tokens - allowed);
      const nextRateLimitState = { tokens: nextTokens, droppedPerSec: dropped };
      const nextRateLimitHistory = [...s.rateLimitHistory, { time: tnow, allowed, dropped }].slice(-90);
      let nextRateLimit = s.rateLimit;
      if (s.rateLimitAuto) {
        if (dropped > 0) {
          nextRateLimit = { ...nextRateLimit, perSecond: Math.max(50, Math.round(nextRateLimit.perSecond * 0.95)) };
        } else if (s.queueDepth < s.autoscaling.targetQueueDepth / 2) {
          nextRateLimit = { ...nextRateLimit, perSecond: Math.min(1000, Math.round(nextRateLimit.perSecond * 1.05)) };
        }
        if (nextRateLimit.perSecond !== s.rateLimit.perSecond) {
          get().addLog(`Rate limit auto → ${nextRateLimit.perSecond}/s`);
        }
      }

      // circuit breaker influence on error rate
      let nextErrRate = s.errorRatePercent;
      if (s.circuitBreaker === 'OPEN') nextErrRate = 0;
      else if (s.circuitBreaker === 'HALF_OPEN') nextErrRate = Math.min(10, nextErrRate + 2);
      else nextErrRate = Math.max(0.5, nextErrRate - 0.5);
      const nextErrorRateHistory = [...s.errorRateHistory, { time: tnow, errorRate: nextErrRate }].slice(-90);

      // autoscaling converge actual toward desired
      const nextActual = s.autoscaling.actual + Math.sign(s.autoscaling.desired - s.autoscaling.actual);
      const nextAutoscaling = { ...s.autoscaling, actual: nextActual };
      const nextAutoscalingHistory = [...s.autoscalingHistory, { time: tnow, desired: s.autoscaling.desired, actual: nextActual }].slice(-90);
      const scaleEvents = [...s.scaleEvents];
      if (nextActual !== s.autoscaling.actual) {
        const direction = nextActual > s.autoscaling.actual ? 'up' : 'down';
        const reason = s.queueDepth > s.autoscaling.targetQueueDepth ? 'queue depth' : 'stabilize';
        scaleEvents.unshift({ at: tnow, direction, reason });
      }

      // cost model (use updated values)
      const nextEstimatedCost = Math.max(5, 1.8 * nextAutoscaling.actual + 0.02 * nextQueueDepth + 0.01 * nextApiLatency);

      set({
        // histories
        latencyHistory: nextLatencyHistory,
        queueHistory: nextQueueHistory,
        rateLimitHistory: nextRateLimitHistory,
        errorRateHistory: nextErrorRateHistory,
        autoscalingHistory: nextAutoscalingHistory,
        // current values
        currentRps: incoming,
        apiLatency: nextApiLatency,
        queueDepth: nextQueueDepth,
        rateLimitState: nextRateLimitState,
        rateLimitTotals: { dropped: s.rateLimitTotals.dropped + dropped },
        rateLimit: nextRateLimit,
        errorRatePercent: nextErrRate,
        autoscaling: nextAutoscaling,
        scaleEvents,
        estimatedHourlyCost: nextEstimatedCost,
      });
    }, 1000);
    return () => clearInterval(interval);
  },

  reset: () => {
    set(() => ({
      ...initialState,
      nodes: Array.from({ length: 6 }).map((_, i) => ({ id: `node-${i + 1}`, status: 'ACTIVE' })),
      eventLog: [`${timestamp()} — System reset to HEALTHY`],
    }));
    flagsStorage.clear();
    rateLimitStorage.clear();
  },

  handleFlushCache: () => logicFlushCache(set, get),
  handleTerminateNode: () => logicTerminateNode(set, get),
  handleKillDatabase: () => logicKillDatabase(set, get),
  handleRegionOutage: () => logicRegionOutage(set, get),
  handleTrafficFlood: () => logicTrafficFlood(set, get),
  handleLatencyInject: (severity) => logicLatencyInject(set, get, severity),
  handleNetworkPartition: (severity) => logicNetworkPartition(set, get, severity),
  handleErrorInject: (severity) => logicErrorInject(set, get, severity),
  handleDiskSaturation: (severity) => logicDiskSaturation(set, get, severity),
  handleQueueJam: (severity) => logicQueueJam(set, get, severity),

  tripCircuitBreaker: (state) => {
    set({ circuitBreaker: state });
    get().addLog(`Circuit breaker -> ${state}`);
  },
  setBrownoutLevel: (level) => {
    set({ brownoutLevel: level });
    get().addLog(`Brownout level -> ${level}`);
  },
  setRateLimit: (cfg) => {
    set({ rateLimit: cfg, rateLimitState: { ...get().rateLimitState, tokens: cfg.burst } });
    get().addLog(`Rate limit set to ${cfg.perSecond}/s burst ${cfg.burst}`);
    rateLimitStorage.updateEntry('limit', cfg);
  },
  setRateLimitAuto: (enabled) => {
    set({ rateLimitAuto: enabled });
    get().addLog(`Rate limit auto-adaptive -> ${enabled ? 'ON' : 'OFF'}`);
  },
  resetRateLimitCounters: () => {
    set((s) => ({ rateLimitState: { ...s.rateLimitState, droppedPerSec: 0 }, rateLimitTotals: { dropped: 0 }, rateLimitHistory: [] }));
    get().addLog('Rate limit counters reset');
  },
  setAutoscalingTargetQueue: (target) => {
    set((s) => ({ autoscaling: { ...s.autoscaling, targetQueueDepth: target } }));
    get().addLog(`Autoscaling target queue depth -> ${target}`);
  },
  forceScaleUp: () => {
    set((s) => ({ autoscaling: { ...s.autoscaling, desired: s.autoscaling.desired + 1 } }));
    get().addLog('Force scale up');
  },
  forceScaleDown: () => {
    set((s) => ({ autoscaling: { ...s.autoscaling, desired: Math.max(1, s.autoscaling.desired - 1) } }));
    get().addLog('Force scale down');
  },
  handleDrainNode: (nodeId) => {
    set((s) => ({ nodes: s.nodes.map((n) => (n.id === nodeId ? { ...n, status: 'TERMINATED' } : n)) }));
    set((s) => {
      const prev = s.nodeStats[nodeId] ?? { cpuPercent: 0, memPercent: 0, restarts: 0, region: s.currentRegion };
      const next = { ...prev, cpuPercent: 0 };
      return { nodeStats: { ...s.nodeStats, [nodeId]: next } };
    });
    get().addLog(`Node ${nodeId} drained`);
  },
  handleRecreateNode: (nodeId) => {
    set((s) => ({
      nodes: s.nodes.map((n) => (n.id === nodeId ? { ...n, status: 'ACTIVE' } : n)),
      nodeStats: { ...s.nodeStats, [nodeId]: { ...(s.nodeStats[nodeId] ?? { cpuPercent: 0, memPercent: 0, restarts: 0, region: s.currentRegion }), restarts: (s.nodeStats[nodeId]?.restarts ?? 0) + 1, cpuPercent: 10, memPercent: 20 } },
    }));
    get().addLog(`Node ${nodeId} recreated`);
  },
  pauseConsumers: (paused) => {
    set({ consumersPaused: paused });
    get().addLog(`Consumers ${paused ? 'paused' : 'resumed'}`);
  },
  increaseConsumerConcurrency: (delta) => {
    set((s) => ({ consumerCount: Math.max(1, s.consumerCount + delta) }));
    get().addLog(`Consumer concurrency -> ${get().consumerCount}`);
  },
  purgeDLQ: () => {
    set({ dlqDepth: 0 });
    get().addLog('Purged DLQ');
  },
  simulatePoisonMessages: (count) => {
    set((s) => ({ dlqDepth: s.dlqDepth + count }));
    get().addLog(`Poisoned ${count} messages to DLQ`);
  },
  reprocessDLQ: (count) => {
    set((s) => ({ dlqDepth: Math.max(0, s.dlqDepth - count) }));
    get().addLog(`Reprocessed ${count} DLQ messages`);
  },
  setFeatureFlag: (name, percent) => {
    set((s) => ({ featureFlags: { ...s.featureFlags, [name]: Math.max(0, Math.min(100, percent)) } }));
    get().addLog(`Feature flag '${name}' -> ${percent}%`);
    const flags = get().featureFlags;
    flagsStorage.updateEntry('flags', flags);
  },
  setSimulationPaused: (paused) => {
    set({ simulationPaused: paused });
    get().addLog(`Simulation ${paused ? 'paused' : 'resumed'}`);
  },
  setDestructiveMode: (mode) => {
    set({ destructiveMode: mode });
    get().addLog(`Mode -> ${mode.toUpperCase()}`);
  },
  startDeployment: ({ strategy }) => {
    set({ deployment: { strategy, progress: 0 } });
    get().addLog(`Deployment started (${strategy})`);
  },
  finishDeployment: () => {
    set({ deployment: { strategy: null, progress: 100 } });
    get().addLog('Deployment finished');
  },
  toggleReadWriteMode: () => {
    set((s) => ({ readWriteMode: s.readWriteMode === 'rw' ? 'ro' : 'rw' }));
    get().addLog(`DB endpoint -> ${get().readWriteMode.toUpperCase()}`);
  },
  forceDnsFailover: () => {
    const target = get().currentRegion === 'us-east-1' ? 'us-west-2' : 'us-east-1';
    set({ currentRegion: target, lastFailoverAt: now(), dnsHealth: 'OK' });
    get().addLog(`DNS forced to ${target}`);
  },
  toggleRoutingPolicy: () => {
    const next = get().routingPolicy === 'latency' ? 'geo' : get().routingPolicy === 'geo' ? 'weighted' : 'latency';
    set({ routingPolicy: next });
    get().addLog(`Routing policy -> ${next}`);
  },
  warmUpCache: () => {
    set((s) => ({ cacheHitRatio: Math.min(100, s.cacheHitRatio + 10) }));
    get().addLog('Cache warmed up');
  },
  setCacheTTL: (ttl) => {
    set({ cacheTTLSeconds: Math.max(30, Math.min(3600, ttl)) });
    get().addLog(`Cache TTL -> ${ttl}s`);
  },

  runScenario: (id) => {
    const sc = scenarios.find((s) => s.id === id);
    if (!sc) return;
    const start = now();
    set({ currentScenarioId: id, scenarioStartedAt: start });
    get().addLog(`Scenario started: ${sc.name}`);
    sc.steps.forEach((step) => {
      setSafeTimeout(() => {
        // ensure still same scenario running
        if (get().currentScenarioId !== id) return;
        step.action(set as any, get as any);
      }, step.atMs);
    });
    setSafeTimeout(() => {
      if (get().currentScenarioId === id) {
        get().addLog(`Scenario finished: ${sc.name}`);
        set({ currentScenarioId: null, scenarioStartedAt: null });
      }
    }, sc.durationMs);
  },
  addScenario: (sc) => {
    set((s) => ({ scenarios: [...s.scenarios, { ...sc, builtin: sc.builtin ?? false }] }));
    get().addLog(`Preset added: ${sc.name}`);
  },
  updateScenario: (id, changes) => {
    set((s) => ({ scenarios: s.scenarios.map((x) => (x.id === id ? { ...x, ...changes } : x)) }));
    get().addLog(`Preset updated: ${id}`);
  },
  duplicateScenario: (id) => {
    const src = get().scenarios.find((x) => x.id === id);
    if (!src) return;
    const copy = { ...src, id: `${src.id}-copy-${Math.random().toString(36).slice(2, 7)}`, name: `${src.name} (Copy)`, builtin: false };
    set((s) => ({ scenarios: [...s.scenarios, copy] }));
    get().addLog(`Preset duplicated: ${src.name}`);
  },
  deleteScenario: (id) => {
    const sc = get().scenarios.find((x) => x.id === id);
    if (!sc || sc.builtin) return;
    set((s) => ({ scenarios: s.scenarios.filter((x) => x.id !== id) }));
    get().addLog(`Preset deleted: ${sc.name}`);
  },
  stopScenario: () => {
    const id = get().currentScenarioId;
    if (id) get().addLog('Scenario stopped');
    set({ currentScenarioId: null, scenarioStartedAt: null });
  },
}));

// types used by simulationLogic (use StoreApi for exact 'setState'/'getState' types)
export type SimulationSetter = StoreApi<SimulationState>['setState'];
export type SimulationGetter = StoreApi<SimulationState>['getState'];


