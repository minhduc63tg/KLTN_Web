import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

function Input({ className, type, ...props }: ComponentProps<'input'>) {
  return (
    <input
      className={cn(
        'border-input bg-surface-raised placeholder:text-muted-foreground/80 aria-invalid:border-destructive aria-invalid:ring-destructive/20 disabled:bg-muted/60 flex h-11 w-full rounded-lg border px-3.5 py-2 text-sm shadow-xs transition-[border-color,box-shadow,background-color] file:mr-3 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:cursor-not-allowed disabled:opacity-70 aria-invalid:ring-2',
        className,
      )}
      data-slot="input"
      type={type}
      {...props}
    />
  );
}

export { Input };
