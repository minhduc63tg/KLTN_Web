import type { SelectHTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

function Select({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        'border-input bg-surface-raised ring-offset-background disabled:bg-muted/60 flex h-11 w-full rounded-lg border px-3.5 py-2 text-sm shadow-xs transition-[border-color,box-shadow,background-color] disabled:cursor-not-allowed disabled:opacity-70',
        className,
      )}
      data-slot="select"
      {...props}
    >
      {children}
    </select>
  );
}

export { Select };
