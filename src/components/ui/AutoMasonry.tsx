import { ReactNode, useMemo } from 'react';
import { MasonryGrid } from '@egjs/react-grid';

type AutoMasonryProps = {
  children: ReactNode;
  columnSize?: number; // base column width in px
  gap?: number; // gap in px
  align?: 'start' | 'center' | 'end' | 'justify';
};

export function AutoMasonry({ children, columnSize = 300, gap = 6, align = 'start' }: AutoMasonryProps) {
  // Egjs expects numbers; memo to avoid re-instantiation churn
  const cs = useMemo(() => columnSize, [columnSize]);
  const g = useMemo(() => gap, [gap]);
  return (
    <MasonryGrid className="w-full" column={0} columnSize={cs as any} gap={g as any} align={align as any}>
      {children}
    </MasonryGrid>
  );
}


