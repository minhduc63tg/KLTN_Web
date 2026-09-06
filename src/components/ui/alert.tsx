import type { HTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

function Alert({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'bg-info-soft/55 text-card-foreground border-info/15 relative w-full rounded-xl border px-4 py-3.5 text-sm',
        className,
      )}
      data-slot="alert"
      role="alert"
      {...props}
    />
  );
}

function AlertTitle({
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h5
      className={cn(
        'mb-1.5 leading-none font-semibold tracking-tight',
        className,
      )}
      data-slot="alert-title"
      {...props}
    />
  );
}

function AlertDescription({
  className,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn('text-muted-foreground text-sm leading-6', className)}
      data-slot="alert-description"
      {...props}
    />
  );
}

export { Alert, AlertDescription, AlertTitle };
