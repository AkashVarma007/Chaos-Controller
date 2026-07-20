import { useMemo } from 'react';
import { useSimulationStore } from '@/core/state';
import { Card } from '@/components/ui/Card';
import { SLOGauge } from '@/components/blue/SLOGauge';

export function InsightsSummaryPanel() {
  const errorBudgetRemaining = useSimulationStore((s) => s.errorBudgetRemaining);
  const rateHist = useSimulationStore((s) => s.rateLimitHistory);
  const errRate = useSimulationStore((s) => s.errorRatePercent);
  const queueDepth = useSimulationStore((s) => s.queueDepth);

  const loadShed = useMemo(() => {
    const last = rateHist.length ? rateHist[rateHist.length - 1] : undefined;
    if (!last) return 0;
    const total = last.allowed + last.dropped;
    return total > 0 ? Math.round((last.dropped / total) * 100) : 0;
  }, [rateHist]);

  const resilienceScore = useMemo(() => {
    // simple heuristic: budget (50%), low error rate (25%), low load shed (25%)
    const a = errorBudgetRemaining / 100 * 50;
    const b = Math.max(0, 25 - errRate) / 25 * 25;
    const c = Math.max(0, 25 - loadShed) / 25 * 25;
    return Math.round(a + b + c);
  }, [errorBudgetRemaining, errRate, loadShed]);

  const insights = useMemo(() => {
    const list: string[] = [];
    if (loadShed > 10) list.push('High load shedding — consider increasing limit or scaling.');
    if (errRate > 5) list.push('Elevated error rate — check breaker and dependencies.');
    if (queueDepth > 200) list.push('Queue backlog rising — consumers may be saturated.');
    if (list.length === 0) list.push('System operating within targets.', 'No anomalies detected.', 'Capacity headroom available.');
    return list.slice(0, 3);
  }, [loadShed, errRate, queueDepth]);

  return (
    <Card title="BLUE TEAM — Insights Summary">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div>
          <div className="text-xs text-slate-400 mb-1">SLO Compliance</div>
          <SLOGauge />
          <div className="mt-2 text-xs text-slate-400">Error budget remaining</div>
          <div className="text-lg font-semibold">{Math.round(errorBudgetRemaining)}%</div>
          <div className="mt-2 text-xs text-slate-400">Load shed</div>
          <div className="text-lg font-semibold">{loadShed}%</div>
          <div className="mt-2 text-xs text-slate-400">Resilience score</div>
          <div className="text-lg font-semibold">{resilienceScore}/100</div>
        </div>
        <div>
          <div className="text-xs text-slate-400 mb-1">Top insights</div>
          <ul className="text-sm list-disc pl-5">
            {insights.map((it, i) => (<li key={i}>{it}</li>))}
          </ul>
        </div>
      </div>
    </Card>
  );
}


