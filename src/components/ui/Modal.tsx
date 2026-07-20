import { ReactNode } from 'react';

export function Modal(props: { open: boolean; title?: string; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  if (!props.open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={props.onClose} />
      <div className="relative w-full max-w-2xl rounded-lg border border-white/10 bg-bg-elevated p-4 shadow-xl">
        {props.title ? <div className="text-sm font-semibold mb-2">{props.title}</div> : null}
        <div>{props.children}</div>
        {props.footer ? <div className="mt-4 flex justify-end gap-2">{props.footer}</div> : null}
      </div>
    </div>
  );
}


