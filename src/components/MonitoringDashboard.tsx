import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Card } from './ui/Card';
import { Badge } from './ui/Badge';
import { NodeHealth } from '@/components/blue/NodeHealth';
import { EventLog } from '@/components/blue/EventLog';
import { SLOGauge } from '@/components/blue/SLOGauge';
import { CircuitBreakerPanelPro } from '@/components/blue/CircuitBreakerPanelPro';
import { RateLimitPanel } from '@/components/blue/RateLimitPanel';
import { RateLimitPanelPro } from '@/components/blue/RateLimitPanelPro';
import { CostMeter } from '@/components/blue/CostMeter';
import { CacheWidget } from '@/components/blue/CacheWidget';
import { SystemOverviewCard } from '@/components/blue/SystemOverviewCard';
import { useSimulationStore } from '@/core/state';
import { ScenarioPresets } from '@/components/red/ScenarioPresets';
import { ManualChaosGrid } from '@/components/red/ManualChaosGrid';
import { AttackConfigurator, type AttackConfig } from '@/components/red/AttackConfigurator';
import { AttackMetrics } from '@/components/red/AttackMetrics';
import { RedAttackAnalytics } from '@/components/red/RedAttackAnalytics';
import { InsightsPanel } from '@/components/blue/InsightsPanel';
import { BlueAdvancedPanel } from '@/components/blue/BlueAdvancedPanel';
import { RateLimitHistoryCard } from '@/components/blue/charts/RateLimitHistoryCard';
import { AutoscalingHistoryCard } from '@/components/blue/charts/AutoscalingHistoryCard';
import { AutoscalingPanelPro } from '@/components/blue/AutoscalingPanelPro';
import { ErrorRateHistoryCard } from '@/components/blue/charts/ErrorRateHistoryCard';
import { BattlegroundCard } from '@/components/blue/charts/BattlegroundCard';
import { BattlegroundProCard } from '@/components/blue/charts/BattlegroundProCard';
import { QueueBacklogPanel } from '@/components/blue/QueueBacklogPanel';
import { DatabaseReplicationPanel } from '@/components/blue/DatabaseReplicationPanel';
import { RegionFailoverPanel } from '@/components/blue/RegionFailoverPanel';
import { CachePanelPro } from '@/components/blue/CachePanelPro';
import { InsightsSummaryPanel } from '@/components/blue/InsightsSummaryPanel';
import { BlueAIEventNarrator } from '@/components/blue/BlueAIEventNarrator';
import { TracingLogsQuickLook } from '@/components/blue/TracingLogsQuickLook';
import { CostEstimatorPanel } from '@/components/blue/CostEstimatorPanel';
import { RunbookPanel } from '@/components/blue/RunbookPanel';
import { GlobalControlsPanel } from '@/components/blue/GlobalControlsPanel';
import { SessionMetadataPanel } from '@/components/blue/SessionMetadataPanel';
import { DetailedAttackConfigurator, type DetailedAttackConfig } from '@/components/red/DetailedAttackConfigurator';
import { ActiveAttacksList } from '@/components/red/ActiveAttacksList';
import { AttackLiveStats } from '@/components/red/AttackLiveStats';
import { AttackAnalyticsChart } from '@/components/red/AttackAnalyticsChart';
import { AttackEventStrip } from '@/components/red/AttackEventStrip';
import { AttackReplayControls } from '@/components/red/AttackReplayControls';
import { AttackCostMeter } from '@/components/red/AttackCostMeter';
import { AttackAuditPanel } from '@/components/red/AttackAuditPanel';
import { SessionControls } from '@/components/red/SessionControls';
import { QuickActionToolbar } from '@/components/red/QuickActionToolbar';
import type { Scenario } from '@/store/scenarios';

type TimePoint = { time: number; value: number };

export function MonitoringDashboard() {
  const addLog = useSimulationStore((s) => s.addLog);
  const addScenario = useSimulationStore((s) => s.addScenario);
  const handleTrafficFlood = useSimulationStore((s) => s.handleTrafficFlood);
  const handleKillDatabase = useSimulationStore((s) => s.handleKillDatabase);
  const handleRegionOutage = useSimulationStore((s) => s.handleRegionOutage);
  const handleFlushCache = useSimulationStore((s) => s.handleFlushCache);
  const rateLimitDropped = useSimulationStore((s) => s.rateLimitState.droppedPerSec);
  const createAttack = useSimulationStore((s) => s.createAttack);
  const updateAttackStats = useSimulationStore((s) => s.updateAttackStats);
  const completeAttackInStore = useSimulationStore((s) => s.completeAttack);
  const selectAttack = useSimulationStore((s) => s.selectAttack);

  const [attackActive, setAttackActive] = useState(false);
  const [attackStartedAt, setAttackStartedAt] = useState<number | null>(null);
  const [attackConfig, setAttackConfig] = useState<AttackConfig>({
    type: 'TRAFFIC_FLOOD',
    target: 'service:orders',
    intensityRps: 10000,
    durationSec: 30,
  });

  // Red team metrics (kept lightweight and updated at 2Hz)
  const attackTrafficHistoryRef = useRef<TimePoint[]>([]);
  const sentTotalRef = useRef<number>(0);
  const droppedTotalRef = useRef<number>(0);
  const succeedTotalRef = useRef<number>(0);
  const tickerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const allowedHistoryRef = useRef<TimePoint[]>([]);
  const droppedHistoryRef = useRef<TimePoint[]>([]);
  const pausedRef = useRef<boolean>(false);
  const remainingRef = useRef<number>(0);

  const stopAttackTicker = useCallback(() => {
    if (tickerRef.current) {
      clearInterval(tickerRef.current);
      tickerRef.current = null;
    }
  }, []);

  const startAttack = useCallback((cfg: AttackConfig) => {
    if (attackActive) return;
    setAttackActive(true);
    setAttackStartedAt(Date.now());
    addLog(`[Blue-AI]: Red Team initiated ${cfg.type} targeting ${cfg.target}. Intensity ${cfg.intensityRps}/s for ${cfg.durationSec}s.`);
    const attackId = createAttack({ type: cfg.type, targets: [cfg.target], intensity: cfg.intensityRps, owner: 'red-team' });
    selectAttack(attackId);

    // Trigger corresponding Blue Team response logic once at start
    if (cfg.type === 'TRAFFIC_FLOOD') handleTrafficFlood();
    if (cfg.type === 'DB_FAILOVER') handleKillDatabase();
    if (cfg.type === 'REGION_OUTAGE') handleRegionOutage();
    if (cfg.type === 'CACHE_STAMPEDE') handleFlushCache();

    // Initialize counters
    sentTotalRef.current = 0;
    droppedTotalRef.current = 0;
    succeedTotalRef.current = 0;
    attackTrafficHistoryRef.current = [];
    allowedHistoryRef.current = [];
    droppedHistoryRef.current = [];
    pausedRef.current = false;
    remainingRef.current = cfg.durationSec;

    // Lightweight periodic update (every 500ms) to maintain smoothness without excessive renders
    tickerRef.current = setInterval(() => {
      const now = Date.now();
      const elapsedSec = attackStartedAt ? (now - attackStartedAt) / 1000 : 0;
      const rps = cfg.intensityRps;
      const sliceRps = rps / 2; // 500ms slice
      sentTotalRef.current += sliceRps;

      // Approximate drops using store's current droppedPerSec
      const droppedThisSlice = rateLimitDropped / 2;
      droppedTotalRef.current += droppedThisSlice;
      succeedTotalRef.current = Math.max(0, sentTotalRef.current - droppedTotalRef.current);

      // Keep a compact rolling series (max 120 points ~ 1 minute @ 500ms)
      const hist = attackTrafficHistoryRef.current;
      const next = [...hist, { time: now, value: rps }];
      attackTrafficHistoryRef.current = next.slice(-120);
      const allowedRps = Math.max(0, rps - rateLimitDropped);
      allowedHistoryRef.current = [...allowedHistoryRef.current, { time: now, value: allowedRps }].slice(-120);
      droppedHistoryRef.current = [...droppedHistoryRef.current, { time: now, value: rateLimitDropped }].slice(-120);
      updateAttackStats(attackId, { sent: sliceRps, allowed: allowedRps / 2, dropped: rateLimitDropped / 2, currentRps: rps });

      // Auto-stop after duration
      if (!pausedRef.current) remainingRef.current = Math.max(0, cfg.durationSec - elapsedSec);
      if (elapsedSec >= cfg.durationSec || remainingRef.current <= 0) {
        stopAttackTicker();
        setAttackActive(false);
        setAttackStartedAt(null);
        addLog(`[Blue-AI]: Attack window ended. Processed ~${Math.round(succeedTotalRef.current)} requests. Error budget intact.`);
        completeAttackInStore(attackId);
      }
    }, 500);
  }, [addLog, attackActive, attackStartedAt, handleFlushCache, handleKillDatabase, handleRegionOutage, handleTrafficFlood, rateLimitDropped, stopAttackTicker, createAttack, selectAttack, updateAttackStats, completeAttackInStore]);

  const stopAttack = useCallback(() => {
    if (!attackActive) return;
    stopAttackTicker();
    setAttackActive(false);
    setAttackStartedAt(null);
    addLog('[Blue-AI]: Red Team aborted attack. Holding steady.');
  }, [attackActive, addLog, stopAttackTicker]);

  const pauseAttack = useCallback(() => {
    if (!attackActive) return;
    pausedRef.current = true;
    stopAttackTicker();
    addLog('[Blue-AI]: Red Team attack paused.');
  }, [attackActive, addLog, stopAttackTicker]);

  const resumeAttack = useCallback(() => {
    if (attackActive || remainingRef.current <= 0) return;
    pausedRef.current = false;
    addLog('[Blue-AI]: Red Team attack resumed.');
    // restart with remaining duration
    startAttack({ ...attackConfig, durationSec: Math.ceil(remainingRef.current) });
  }, [attackActive, addLog, attackConfig, startAttack]);

  const saveAsPreset = useCallback((cfg: DetailedAttackConfig) => {
    const id = `custom-${cfg.type}-${Math.random().toString(36).slice(2, 6)}`;
    const scenario: Scenario = {
      id,
      name: `Custom ${cfg.type}`,
      description: `Saved preset for ${cfg.type} (${cfg.mode})`,
      durationMs: cfg.durationSec * 1000,
      impactedSystems: [cfg.type.toLowerCase().replace('_', '-')],
      defaultIntensity: cfg.intensityRps,
      confidenceScore: 70,
      builtin: false,
      steps: [
        {
          atMs: 0,
          label: 'Start',
          action: (set, get) => {
            // map to closest handler
            const st = get();
            if (cfg.type === 'TRAFFIC_FLOOD') st.handleTrafficFlood();
            else if (cfg.type === 'DB_FAILOVER') st.handleKillDatabase();
            else if (cfg.type === 'REGION_OUTAGE') st.handleRegionOutage();
            else if (cfg.type === 'CACHE_STAMPEDE') st.handleFlushCache();
          }
        }
      ]
    };
    addScenario(scenario);
    addLog(`[Blue-AI]: Preset saved '${scenario.name}'`);
  }, [addScenario, addLog, attackConfig]);

  useEffect(() => {
    return () => stopAttackTicker();
  }, [stopAttackTicker]);

  const attackTrafficHistory = attackTrafficHistoryRef.current;
  const allowedHistory = allowedHistoryRef.current;
  const droppedSeries = droppedHistoryRef.current;
  const attackMetrics = useMemo(() => ({
    sent: Math.round(sentTotalRef.current),
    dropped: Math.max(0, Math.round(droppedTotalRef.current)),
    succeeded: Math.max(0, Math.round(succeedTotalRef.current)),
    active: attackActive,
  }), [attackActive]);

  return (
    <div className="grid grid-cols-12 gap-3">
      {/* Row 1: BLUE TEAM KPIs + Legend */}
      <div className="col-span-12 sm:col-span-6 lg:col-span-3">
        <SystemOverviewCard />
      </div>
      <div className="col-span-12 sm:col-span-6 lg:col-span-3">
        <Card title="BLUE TEAM — SLO / Error Budget">
          <SLOGauge />
        </Card>
      </div>
      <div className="col-span-12 sm:col-span-6 lg:col-span-3">
        <Card title="BLUE TEAM — Cost">
          <CostMeter />
        </Card>
      </div>
      <div className="col-span-12 sm:col-span-6 lg:col-span-3">
        <Card title="BLUE TEAM — Cache Hit Ratio">
          <CacheWidget />
        </Card>
      </div>
      <div className="col-span-12 sm:col-span-6 lg:col-span-3">
        <Card title="Legend">
          <div className="flex items-center gap-3 text-sm">
            <Badge label="Red Team" variant="danger" />
            <span className="text-slate-400">Attack traffic (req/s)</span>
          </div>
          <div className="flex items-center gap-3 mt-2 text-sm">
            <Badge label="Blue Team" variant="info" />
            <span className="text-slate-400">System telemetry (latency, limits, autoscaling)</span>
          </div>
        </Card>
      </div>

      {/* Row 2: Red | Battleground | Blue */}
      <div className="col-span-12 lg:col-span-3">
        <div className="mb-3">
          <QuickActionToolbar />
        </div>
        <div className="mb-3">
          <SessionControls />
        </div>
        <Card title="RED TEAM — Presets">
          <ScenarioPresets />
        </Card>
        <div className="mt-3">
          <ActiveAttacksList />
        </div>
        <div className="mt-3">
          <ManualChaosGrid />
        </div>
        <div className="mt-3" />
        <DetailedAttackConfigurator
          initial={{ ...attackConfig, targets: [attackConfig.target], unit: 'rps', mode: 'one-shot', distribution: 'uniform', origin: 'global', deterministic: false }}
          active={attackActive}
          onStart={(cfg) => {
            setAttackConfig({ type: cfg.type, target: cfg.targets[0] ?? attackConfig.target, intensityRps: cfg.intensityRps, durationSec: cfg.durationSec });
            startAttack({ type: cfg.type, target: cfg.targets[0] ?? attackConfig.target, intensityRps: cfg.intensityRps, durationSec: cfg.durationSec });
          }}
          onStop={stopAttack}
          onPause={pauseAttack}
          onResume={resumeAttack}
          onSavePreset={saveAsPreset}
        />
        <div className="mt-3">
          <Card title="RED TEAM — Attack Metrics">
            <AttackMetrics sent={attackMetrics.sent} succeeded={attackMetrics.succeeded} dropped={attackMetrics.dropped} active={attackMetrics.active} />
          </Card>
        </div>
        <div className="mt-3">
          <AttackLiveStats />
        </div>
        <div className="mt-3">
          <AttackCostMeter />
        </div>
        <div className="mt-3">
          <Card title="RED TEAM — Attack Analytics">
            <RedAttackAnalytics
              attack={attackTrafficHistory}
              allowed={allowedHistory}
              dropped={droppedSeries}
            />
          </Card>
        </div>
      </div>

      <div className="col-span-12 lg:col-span-6">
        <BattlegroundProCard
          attack={attackTrafficHistory}
          latency={useSimulationStore.getState().latencyHistory}
          onCorrelate={() => {
            // simple correlation hook: scroll to rate limit card
            document.querySelector('[data-panel="metrics"]')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />
        <div className="mt-3 grid grid-cols-1 lg:grid-cols-2 gap-3">
          <RateLimitHistoryCard />
          <AutoscalingHistoryCard />
          <ErrorRateHistoryCard />
        </div>
        <div className="mt-3">
          <AttackAnalyticsChart />
        </div>
        <div className="mt-3">
          <AttackEventStrip />
        </div>
        <div className="mt-3">
          <AttackReplayControls />
        </div>
        <div className="mt-3">
          <AttackAuditPanel />
        </div>
        <div className="mt-3">
          <BlueAIEventNarrator />
        </div>
        <div className="mt-3">
          <TracingLogsQuickLook />
        </div>
      </div>

      <div className="col-span-12 lg:col-span-3">
        <div className="space-y-3">
          <SessionMetadataPanel />
          <GlobalControlsPanel />
          <RateLimitPanelPro />
          <Card title="BLUE TEAM — Node Health / Autoscaling">
            <NodeHealth />
          </Card>
          <AutoscalingPanelPro />
          <CircuitBreakerPanelPro />
          <QueueBacklogPanel />
          <DatabaseReplicationPanel />
          <RegionFailoverPanel />
          <CachePanelPro />
          <CostEstimatorPanel />
          <InsightsSummaryPanel />
          <RunbookPanel />
          <Card title="INSIGHTS">
            <InsightsPanel />
          </Card>
          <BlueAdvancedPanel />
        </div>
      </div>

      {/* Row 3: Event Log */}
      <div className="col-span-12">
        <Card title="BLUE TEAM — Event Log">
          <EventLog />
        </Card>
      </div>
    </div>
  );
}
