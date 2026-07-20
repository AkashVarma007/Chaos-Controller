import { useEffect } from 'react';
import { useSimulationStore } from '@/core/state';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export function QuickActionToolbar() {
  const st = useSimulationStore.getState();
  const flood = () => st.handleTrafficFlood();
  const kill = () => st.handleKillDatabase();
  const region = () => st.handleRegionOutage();
  const flush = () => st.handleFlushCache();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'f' || e.key === 'F') flood();
      else if (e.key === 'k' || e.key === 'K') kill();
      else if (e.key === 'r' || e.key === 'R') region();
      else if (e.key === 'c' || e.key === 'C') flush();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <Card title="RED TEAM — Quick Actions">
      <div className="flex flex-wrap gap-2">
        <Button onClick={flood}>Flood (F)</Button>
        <Button onClick={kill} variant="danger">Kill DB (K)</Button>
        <Button onClick={region} variant="secondary">Region (R)</Button>
        <Button onClick={flush} variant="secondary">Flush (C)</Button>
      </div>
      <div className="text-[11px] text-slate-500 mt-2">Hotkeys: F flood, K kill-db, R region-outage, C flush cache</div>
    </Card>
  );
}


