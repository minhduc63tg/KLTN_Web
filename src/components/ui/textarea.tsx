import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return (
    <textarea
      className={cn(
        'border-input bg-surface-raised placeholder:text-muted-foreground/80 aria-invalid:border-destructive aria-invalid:ring-destructive/20 disabled:bg-muted/60 flex min-h-28 w-full resize-y rounded-lg border px-3.5 py-3 text-sm shadow-xs transition-[border-color,box-shadow,background-color] disabled:cursor-not-allowed disabled:opacity-70 aria-invalid:ring-2',
        className,
      )}
      data-slot="textarea"
      {...props}
    />
  );
}

export { Textarea };
