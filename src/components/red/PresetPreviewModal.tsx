import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import type { Scenario } from '@/store/scenarios';
import { ChartWidget } from '@/components/common/ChartWidget';

function mockCurve(durationMs: number): Array<{ time: number; v: number }> {
  const now = Date.now();
  const points = 60;
  const step = durationMs / points;
  const data: Array<{ time: number; v: number }> = [];
  for (let i = 0; i <= points; i++) {
    const t = now + i * step;
    const x = i / points;
    const v = Math.round(100 + 400 * Math.sin(Math.PI * x) + 100 * Math.random());
    data.push({ time: t, v });
  }
  return data;
}

export function PresetPreviewModal(props: {
  open: boolean;
  scenario: Scenario | null;
  onClose: () => void;
  onConfirm: (scenarioId: string) => void;
}) {
  const data = props.scenario ? mockCurve(props.scenario.durationMs) : [];
  return (
    <Modal
      open={props.open}
      title={props.scenario ? `Preview: ${props.scenario.name}` : 'Preview'}
      onClose={props.onClose}
      footer={
        <>
          <Button variant="secondary" onClick={props.onClose}>Cancel</Button>
          {props.scenario ? <Button onClick={() => props.onConfirm(props.scenario!.id)}>Confirm Launch</Button> : null}
        </>
      }
    >
      {props.scenario ? (
        <div className="space-y-3">
          <div className="text-xs text-slate-300">{props.scenario.description}</div>
          <div className="h-[180px]">
            <ChartWidget data={data} xKey="time" yKey="v" color="#ef4444" />
          </div>
          <div>
            <div className="text-xs font-semibold mb-1">Sequence</div>
            <ul className="text-xs text-slate-300 list-disc pl-4">
              {props.scenario.steps.map((s, i) => (
                <li key={i}>{s.label ?? `T+${s.atMs}ms`}</li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}


