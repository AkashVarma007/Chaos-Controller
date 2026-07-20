import type { SimulationGetter, SimulationSetter } from './simulationStore';

export type ScenarioStep = {
  atMs: number; // when to fire, relative to scenario start
  action: (set: SimulationSetter, get: SimulationGetter) => void;
  label?: string;
};

export type Scenario = {
  id: string;
  name: string;
  description: string;
  durationMs: number;
  // metadata for Red Team presets
  impactedSystems?: string[];
  defaultIntensity?: number;
  confidenceScore?: number; // 0..100
  builtin?: boolean;
  steps: ScenarioStep[];
};

// Helper factories referencing store actions by name to avoid import cycles
const actions = (set: SimulationSetter, get: SimulationGetter) => get();

export const scenarios: Scenario[] = [
  {
    id: 'traffic-flood-and-autoscale',
    name: 'Traffic Flood + Autoscale',
    description: 'Burst traffic, queue growth, then autoscaler drains backlog.',
    durationMs: 15000,
    impactedSystems: ['api', 'queue', 'autoscaler'],
    defaultIntensity: 5000,
    confidenceScore: 90,
    builtin: true,
    steps: [
      { atMs: 0, action: (set, get) => actions(set, get).handleTrafficFlood(), label: 'Start flood' },
    ],
  },
  {
    id: 'db-failover',
    name: 'DB Failover',
    description: 'Kill primary DB, trigger failover, recover.',
    durationMs: 12000,
    impactedSystems: ['db', 'api'],
    defaultIntensity: 1,
    confidenceScore: 85,
    builtin: true,
    steps: [
      { atMs: 0, action: (set, get) => actions(set, get).handleKillDatabase(), label: 'Kill DB' },
    ],
  },
  {
    id: 'region-outage',
    name: 'Region Outage',
    description: 'Simulate outage and failover between regions.',
    durationMs: 12000,
    impactedSystems: ['region', 'routing'],
    defaultIntensity: 1,
    confidenceScore: 80,
    builtin: true,
    steps: [
      { atMs: 0, action: (set, get) => actions(set, get).handleRegionOutage(), label: 'Outage' },
    ],
  },
  {
    id: 'cache-stampede',
    name: 'Cache Stampede',
    description: 'Flush cache, latency spikes, rebuild.',
    durationMs: 8000,
    impactedSystems: ['cache', 'api'],
    defaultIntensity: 1,
    confidenceScore: 88,
    builtin: true,
    steps: [
      { atMs: 0, action: (set, get) => actions(set, get).handleFlushCache(), label: 'Flush cache' },
    ],
  },
  {
    id: 'circuit-breaker',
    name: 'Circuit Breaker + Brownout',
    description: 'Trip breaker, enable brownout, recover.',
    durationMs: 14000,
    impactedSystems: ['breaker', 'features'],
    defaultIntensity: 1,
    confidenceScore: 75,
    builtin: true,
    steps: [
      { atMs: 0, action: (set, get) => get().tripCircuitBreaker('OPEN'), label: 'Open breaker' },
      { atMs: 5000, action: (set, get) => get().setBrownoutLevel(2), label: 'Brownout' },
      { atMs: 9000, action: (set, get) => get().tripCircuitBreaker('HALF_OPEN'), label: 'Half-open' },
      { atMs: 12000, action: (set, get) => get().tripCircuitBreaker('CLOSED'), label: 'Close breaker' },
      { atMs: 13000, action: (set, get) => get().setBrownoutLevel(0), label: 'Restore features' },
    ],
  },
  {
    id: 'rate-limit-and-dlq',
    name: 'Rate Limiting + DLQ',
    description: 'Exceed quota, shed load, poison messages to DLQ then reprocess.',
    durationMs: 16000,
    impactedSystems: ['rate-limit', 'queue', 'dlq'],
    defaultIntensity: 200,
    confidenceScore: 82,
    builtin: true,
    steps: [
      { atMs: 0, action: (set, get) => get().setRateLimit({ perSecond: 50, burst: 100 }), label: 'Tighten limits' },
      { atMs: 2000, action: (set, get) => get().simulatePoisonMessages(25), label: 'Poison to DLQ' },
      { atMs: 10000, action: (set, get) => get().reprocessDLQ(15), label: 'Reprocess DLQ' },
    ],
  },
  {
    id: 'deployment-canary',
    name: 'Canary Rollout',
    description: 'Rollout feature flag gradually; watch error rate and rollback/complete.',
    durationMs: 18000,
    impactedSystems: ['deployment', 'flags', 'error-rate'],
    defaultIntensity: 100,
    confidenceScore: 78,
    builtin: true,
    steps: [
      { atMs: 0, action: (set, get) => get().startDeployment({ strategy: 'canary' }), label: 'Start canary' },
      { atMs: 4000, action: (set, get) => get().setFeatureFlag('newCheckout', 10), label: '10% rollout' },
      { atMs: 8000, action: (set, get) => get().setFeatureFlag('newCheckout', 50), label: '50% rollout' },
      { atMs: 12000, action: (set, get) => get().setFeatureFlag('newCheckout', 100), label: '100% rollout' },
      { atMs: 16000, action: (set, get) => get().finishDeployment(), label: 'Finish' },
    ],
  },
];


