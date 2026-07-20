import { useCallback } from 'react';
import { Button } from '../ui/Button';

export type AttackType = 'TRAFFIC_FLOOD' | 'DB_FAILOVER' | 'REGION_OUTAGE' | 'CACHE_STAMPEDE';

export type AttackConfig = {
  type: AttackType;
  target: string;
  intensityRps: number;
  durationSec: number;
};

export function AttackConfigurator(props: {
  config: AttackConfig;
  active: boolean;
  onChange: (cfg: AttackConfig) => void;
  onStart: () => void;
  onStop: () => void;
}) {
  const { config, active, onChange, onStart, onStop } = props;

  const update = useCallback(<K extends keyof AttackConfig>(key: K, value: AttackConfig[K]) => {
    onChange({ ...config, [key]: value });
  }, [config, onChange]);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <label className="text-xs text-slate-400">Attack Type</label>
        <select
          className="col-span-2 bg-bg/60 border border-white/10 rounded px-2 py-1 text-sm"
          value={config.type}
          onChange={(e) => update('type', e.target.value as AttackType)}
          disabled={active}
        >
          <option value="TRAFFIC_FLOOD">Traffic Flood</option>
          <option value="DB_FAILOVER">DB Failover</option>
          <option value="REGION_OUTAGE">Regional Outage</option>
          <option value="CACHE_STAMPEDE">Cache Stampede</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <label className="text-xs text-slate-400">Target</label>
        <input
          className="col-span-2 bg-bg/60 border border-white/10 rounded px-2 py-1 text-sm"
          value={config.target}
          onChange={(e) => update('target', e.target.value)}
          disabled={active}
          placeholder="e.g., service:orders"
        />
      </div>

      <div className="grid grid-cols-2 gap-2 items-center">
        <label className="text-xs text-slate-400">Intensity (req/s)</label>
        <input
          type="range"
          min={1000}
          max={200000}
          step={1000}
          value={config.intensityRps}
          onChange={(e) => update('intensityRps', Number(e.target.value))}
          disabled={active}
          className="col-span-2"
        />
        <div className="text-xs text-right col-span-2">{config.intensityRps.toLocaleString()} req/s</div>
      </div>

      <div className="grid grid-cols-2 gap-2 items-center">
        <label className="text-xs text-slate-400">Duration (s)</label>
        <input
          type="range"
          min={5}
          max={180}
          step={5}
          value={config.durationSec}
          onChange={(e) => update('durationSec', Number(e.target.value))}
          disabled={active}
          className="col-span-2"
        />
        <div className="text-xs text-right col-span-2">{config.durationSec}s</div>
      </div>

      <div className="flex gap-2">
        {active ? (
          <Button variant="danger" onClick={onStop} className="flex-1">Stop</Button>
        ) : (
          <Button onClick={onStart} className="flex-1">Start Attack</Button>
        )}
      </div>
    </div>
  );
}


