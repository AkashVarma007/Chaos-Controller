export function timestamp(): string {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

export function uid(prefix = 'node'): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

// Lightweight element size hook using ResizeObserver
import { useEffect, useRef, useState } from 'react';

export function useElementSize<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const lastSizeRef = useRef({ width: 0, height: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const cr = entry.contentRect;
        const next = { width: Math.round(cr.width), height: Math.round(cr.height) };
        const prev = lastSizeRef.current;
        if (next.width === prev.width && next.height === prev.height) {
          continue;
        }
        lastSizeRef.current = next;
        // Defer the state update to the next frame to avoid nested layout/update loops
        requestAnimationFrame(() => {
          setSize(next);
        });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return { ref, size } as const;
}


