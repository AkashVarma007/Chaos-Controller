import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { useSimulationStore } from '@/core/state';
import { useState } from 'react';
import { PresetPreviewModal } from './PresetPreviewModal';
import type { Scenario } from '@/store/scenarios';

export function ScenarioPresets() {
  const scenarios = useSimulationStore((s) => s.scenarios);
  const runScenario = useSimulationStore((s) => s.runScenario);
  const stopScenario = useSimulationStore((s) => s.stopScenario);
  const currentScenarioId = useSimulationStore((s) => s.currentScenarioId);
  const duplicateScenario = useSimulationStore((s) => s.duplicateScenario);
  const deleteScenario = useSimulationStore((s) => s.deleteScenario);

  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewTarget, setPreviewTarget] = useState<Scenario | null>(null);

  return (
    <Card title="Scenario Presets">
      <div className="space-y-2 max-h-80 overflow-auto pr-1">
        {scenarios.map((sc) => {
          const meta = [
            sc.impactedSystems?.join(', ') || '—',
            sc.defaultIntensity ? `Int: ${sc.defaultIntensity}` : undefined,
            `Dur: ${Math.round(sc.durationMs / 1000)}s`,
            sc.confidenceScore !== undefined ? `Conf: ${sc.confidenceScore}%` : undefined,
          ].filter(Boolean).join(' · ');
          return (
            <div key={sc.id} className="flex items-start gap-2 group">
              <div className="flex-1">
                <div className="text-sm font-medium">{sc.name}</div>
                <div className="text-xs text-slate-400">{sc.description}</div>
                <div className="text-[11px] text-slate-500 mt-1">{meta}</div>
              </div>
              <div className="flex flex-col gap-1">
                {currentScenarioId === sc.id ? (
                  <Button variant="danger" onClick={() => stopScenario()}>Stop</Button>
                ) : (
                  <Button onClick={() => runScenario(sc.id)}>Launch</Button>
                )}
                <div className="flex gap-1">
                  <Button variant="secondary" onClick={() => { setPreviewTarget(sc); setPreviewOpen(true); }}>Preview</Button>
                  <Button variant="secondary" disabled>Edit</Button>
                </div>
                <div className="flex gap-1">
                  <Button variant="secondary" onClick={() => duplicateScenario(sc.id)}>Duplicate</Button>
                  <Button variant="secondary" disabled={!!sc.builtin} onClick={() => deleteScenario(sc.id)}>Delete</Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <PresetPreviewModal
        open={previewOpen}
        scenario={previewTarget}
        onClose={() => setPreviewOpen(false)}
        onConfirm={(id) => { runScenario(id); setPreviewOpen(false); }}
      />
    </Card>
  );
}


