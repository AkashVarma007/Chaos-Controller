import { useEffect, useMemo, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ChartWidget } from '@/components/common/ChartWidget';
import type { AttackConfig } from './AttackConfigurator';

type Mode = 'one-shot' | 'continuous' | 'ramp' | 'burst';
type Distribution = 'uniform' | 'random' | 'geo';
type Origin = 'global' | 'region';

export type DetailedAttackConfig = AttackConfig & {
  targets: string[];
  unit: 'rps' | 'err' | 'latency';
  mode: Mode;
  distribution: Distribution;
  origin: Origin;
  originRegion?: string;
  deterministic: boolean;
  seed?: number;
};

export function DetailedAttackConfigurator(props: {
  initial: DetailedAttackConfig;
  active: boolean;
  onStart: (cfg: DetailedAttackConfig) => void;
  onStop: () => void;
  onPause: () => void;
  onResume: () => void;
  onSavePreset: (cfg: DetailedAttackConfig) => void;
}) {
  const [cfg, setCfg] = useState<DetailedAttackConfig>(props.initial);
  const [endTime, setEndTime] = useState<string>('');
  const [durationUnit, setDurationUnit] = useState<'s'|'min'>('s');

  useEffect(() => {
    const ms = (durationUnit === 's' ? cfg.durationSec : cfg.durationSec * 60) * 1000;
    setEndTime(new Date(Date.now() + ms).toLocaleTimeString());
  }, [cfg.durationSec, durationUnit]);

  const preview = useMemo(() => {
    const now = Date.now();
    const points = 60;
    const arr = [];
    for (let i=0;i<points;i++) {
      const t = now + (i * (cfg.durationSec * 1000 / points));
      let v = cfg.intensityRps;
      if (cfg.mode === 'ramp') v = Math.round((cfg.intensityRps * i) / points);
      if (cfg.mode === 'burst') v = i < points/3 ? cfg.intensityRps * 1.5 : cfg.intensityRps * 0.6;
      if (cfg.distribution === 'random') v += Math.round((Math.random() - 0.5) * 0.2 * cfg.intensityRps);
      arr.push({ time: t, v: Math.max(0, v) });
    }
    return arr;
  }, [cfg.intensityRps, cfg.mode, cfg.durationSec, cfg.distribution]);

  return (
    <Card title="RED TEAM — Attack Configuration (Detailed)">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <label className="text-xs text-slate-400">Attack Type</label>
            <select className="col-span-2 bg-bg/60 border border-white/10 rounded px-2 py-1 text-sm"
              value={cfg.type}
              onChange={(e) => setCfg({ ...cfg, type: e.target.value as any })}
              disabled={props.active}
            >
              <option value="TRAFFIC_FLOOD">Traffic Flood</option>
              <option value="DB_FAILOVER">DB Failover</option>
              <option value="REGION_OUTAGE">Regional Outage</option>
              <option value="CACHE_STAMPEDE">Cache Stampede</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="text-xs text-slate-400">Target Services</label>
            <input className="col-span-2 bg-bg/60 border border-white/10 rounded px-2 py-1 text-sm"
              placeholder="service:orders, service:payments"
              value={cfg.targets.join(', ')}
              onChange={(e) => setCfg({ ...cfg, targets: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
              disabled={props.active}
            />
          </div>

          <div className="grid grid-cols-2 gap-2 items-center">
            <label className="text-xs text-slate-400">Intensity</label>
            <div className="col-span-2 flex items-center gap-2">
              <input type="range" min={1000} max={200000} step={1000} value={cfg.intensityRps} onChange={(e) => setCfg({ ...cfg, intensityRps: Number(e.target.value) })} disabled={props.active} />
              <input className="w-24 bg-bg/60 border border-white/10 rounded px-2 py-1 text-sm" type="number" value={cfg.intensityRps} onChange={(e) => setCfg({ ...cfg, intensityRps: Number(e.target.value) })} disabled={props.active} />
              <select className="bg-bg/60 border border-white/10 rounded px-2 py-1 text-sm" value={cfg.unit} onChange={(e) => setCfg({ ...cfg, unit: e.target.value as any })} disabled={props.active}>
                <option value="rps">req/s</option>
                <option value="err">err %</option>
                <option value="latency">latency ms</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 items-center">
            <label className="text-xs text-slate-400">Duration</label>
            <div className="col-span-2 flex items-center gap-2">
              <input type="number" className="w-24 bg-bg/60 border border-white/10 rounded px-2 py-1 text-sm"
                value={cfg.durationSec}
                onChange={(e) => setCfg({ ...cfg, durationSec: Number(e.target.value) })}
                disabled={props.active}
              />
              <select className="bg-bg/60 border border-white/10 rounded px-2 py-1 text-sm" value={durationUnit} onChange={(e) => setDurationUnit(e.target.value as any)} disabled={props.active}>
                <option value="s">seconds</option>
                <option value="min">minutes</option>
              </select>
              <div className="text-[11px] text-slate-400">Ends ~ {endTime}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="text-xs text-slate-400">Mode</label>
            <select className="col-span-2 bg-bg/60 border border-white/10 rounded px-2 py-1 text-sm" value={cfg.mode} onChange={(e) => setCfg({ ...cfg, mode: e.target.value as Mode })} disabled={props.active}>
              <option value="one-shot">One-shot</option>
              <option value="continuous">Continuous</option>
              <option value="ramp">Ramp</option>
              <option value="burst">Burst</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="text-xs text-slate-400">Distribution</label>
            <select className="col-span-2 bg-bg/60 border border-white/10 rounded px-2 py-1 text-sm" value={cfg.distribution} onChange={(e) => setCfg({ ...cfg, distribution: e.target.value as Distribution })} disabled={props.active}>
              <option value="uniform">Uniform</option>
              <option value="random">Random</option>
              <option value="geo">Geo-weighted</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="text-xs text-slate-400">Origin</label>
            <div className="col-span-2 flex items-center gap-2">
              <label className="text-sm inline-flex items-center gap-1"><input type="radio" checked={cfg.origin==='global'} onChange={() => setCfg({ ...cfg, origin: 'global' })} disabled={props.active} /> Global</label>
              <label className="text-sm inline-flex items-center gap-1"><input type="radio" checked={cfg.origin==='region'} onChange={() => setCfg({ ...cfg, origin: 'region' })} disabled={props.active} /> Region</label>
              {cfg.origin === 'region' ? <input className="bg-bg/60 border border-white/10 rounded px-2 py-1 text-sm" placeholder="us-east-1" value={cfg.originRegion ?? ''} onChange={(e) => setCfg({ ...cfg, originRegion: e.target.value })} disabled={props.active} /> : null}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="text-xs text-slate-400">Deterministic</label>
            <div className="col-span-2 flex items-center gap-2">
              <input type="checkbox" checked={cfg.deterministic} onChange={(e) => setCfg({ ...cfg, deterministic: e.target.checked })} disabled={props.active} />
              {cfg.deterministic ? <input className="w-24 bg-bg/60 border border-white/10 rounded px-2 py-1 text-sm" type="number" value={cfg.seed ?? 0} onChange={(e) => setCfg({ ...cfg, seed: Number(e.target.value) })} /> : null}
            </div>
          </div>
        </div>
        <div className="space-y-2">
          <div className="h-[180px]">
            <ChartWidget data={preview} xKey="time" yKey="v" color="#ef4444" />
          </div>
          <div className="text-xs text-slate-400">
            Estimated cost delta: ${(0.0001 * cfg.intensityRps * cfg.durationSec).toFixed(2)}
          </div>
          <div className="flex flex-wrap gap-2">
            {!props.active ? <Button onClick={() => props.onStart(cfg)}>Start</Button> : <Button variant="danger" onClick={props.onStop}>Stop</Button>}
            {props.active ? <Button variant="secondary" onClick={props.onPause}>Pause</Button> : null}
            {props.active ? <Button variant="secondary" onClick={props.onResume}>Resume</Button> : null}
            <Button variant="secondary" onClick={() => props.onSavePreset(cfg)}>Save as Preset</Button>
          </div>
        </div>
      </div>
    </Card>
  );
}


