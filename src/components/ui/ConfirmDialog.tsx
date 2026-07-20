import { ReactNode } from 'react';
import { Modal } from './Modal';
import { Button } from './Button';

export function ConfirmDialog(props: {
  open: boolean;
  title?: string;
  message: ReactNode;
  requiredRole?: string;
  currentRole?: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const allowed = !props.requiredRole || roleOk(props.currentRole ?? 'viewer', props.requiredRole);
  return (
    <Modal open={props.open} title={props.title ?? 'Confirm'} onClose={props.onCancel} footer={
      <>
        <Button variant="secondary" onClick={props.onCancel}>Cancel</Button>
        <Button onClick={props.onConfirm} disabled={!allowed}>Confirm</Button>
      </>
    }>
      <div className="text-sm">{props.message}</div>
      {props.requiredRole ? (
        <div className="mt-2 text-xs text-slate-400">Requires role: <span className="font-mono">{props.requiredRole}</span>. You are: <span className="font-mono">{props.currentRole}</span>.</div>
      ) : null}
    </Modal>
  );
}

function roleOk(current: string, need: string) {
  const order: Record<string, number> = { viewer: 0, operator: 1, admin: 2 };
  return (order[current] ?? 0) >= (order[need] ?? 0);
}


