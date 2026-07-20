import { useMemo } from 'react';
import { ChartWidget } from '@/components/common/ChartWidget';

export function BattlegroundChart(props: {
  latency: Array<{ time: number; latency: number }>;
  attack: Array<{ time: number; value: number }>;
}) {
  const attackSeries = useMemo(() => props.attack.map((p) => ({ time: p.time, rps: p.value })), [props.attack]);
  return (
    <div className="relative h-[280px]">
      <div className="absolute inset-0">
        <ChartWidget data={props.latency} xKey="time" yKey="latency" color="#3b82f6" />
      </div>
      <div className="absolute inset-0 pointer-events-none opacity-80">
        <ChartWidget data={attackSeries} xKey="time" yKey="rps" color="#ef4444" />
      </div>
    </div>
  );
}

export function OverlayTwoSeries(props: {
  a: Array<{ time: number; value: number }>;
  b: Array<{ time: number; value: number }>;
  aColor: string;
  bColor: string;
}) {
  const aSeries = useMemo(() => props.a.map((p) => ({ time: p.time, v1: p.value })), [props.a]);
  const bSeries = useMemo(() => props.b.map((p) => ({ time: p.time, v2: p.value })), [props.b]);
  return (
    <div className="relative h-[180px]">
      <div className="absolute inset-0">
        <ChartWidget data={aSeries} xKey="time" yKey="v1" color={props.aColor} />
      </div>
      <div className="absolute inset-0 pointer-events-none opacity-80">
        <ChartWidget data={bSeries} xKey="time" yKey="v2" color={props.bColor} />
      </div>
    </div>
  );
}

export function SingleSeries(props: { data: Array<{ time: number; value: number }>; color: string }) {
  const ds = useMemo(() => props.data.map((p) => ({ time: p.time, v: p.value })), [props.data]);
  return (
    <div className="h-[180px]">
      <ChartWidget data={ds} xKey="time" yKey="v" color={props.color} />
    </div>
  );
}


