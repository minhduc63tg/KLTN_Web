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
        'border-input bg-background ring-offset-background flex h-10 w-full rounded-md border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50',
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
