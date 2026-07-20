import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from '@/core/charts';
import { useElementSize } from '@/lib/utils';
import { useId } from 'react';

type ChartWidgetProps<T extends object> = {
  data: T[];
  xKey: keyof T;
  yKey: keyof T;
  color?: string;
  animate?: boolean;
};

export function ChartWidget<T extends { [key: string]: any }>({ data, xKey, yKey, color = '#34d399', animate = false }: ChartWidgetProps<T>) {
  const { ref, size } = useElementSize<HTMLDivElement>();
  const ready = size.width > 10 && size.height > 10;
  const gradientId = useId();
  return (
    <div ref={ref} className="h-40">
      {ready ? (
        <ResponsiveContainer width={size.width} height={size.height}>
          <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.8} />
              <stop offset="95%" stopColor={color} stopOpacity={0.05} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
          <XAxis dataKey={xKey as string} tickFormatter={(t) => new Date(t).toLocaleTimeString([], { minute: '2-digit', second: '2-digit' })} stroke="#94a3b8" tickLine={false} />
          <YAxis stroke="#94a3b8" tickLine={false} />
          <Tooltip contentStyle={{ background: '#0f1521', border: '1px solid rgba(255,255,255,0.1)' }} labelFormatter={(t) => new Date(t).toLocaleTimeString()} />
          <Area type="monotone" dataKey={yKey as string} stroke={color} fillOpacity={1} fill={`url(${`#${gradientId}`})`} isAnimationActive={animate} />
          </AreaChart>
        </ResponsiveContainer>
      ) : null}
    </div>
  );
}


