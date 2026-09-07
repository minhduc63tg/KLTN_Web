import type { HTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

export function DataTableSurface({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'bg-card border-border/80 overflow-hidden rounded-2xl border shadow-[0_1px_2px_rgba(15,23,42,0.03),0_8px_24px_rgba(15,23,42,0.025)]',
        className,
      )}
      {...props}
    />
  );
}
