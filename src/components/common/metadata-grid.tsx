import type { LucideIcon } from 'lucide-react';
import type { HTMLAttributes, ReactNode } from 'react';

import { cn } from '@/lib/utils';

export function MetadataGrid({
  className,
  ...props
}: HTMLAttributes<HTMLDListElement>) {
  return (
    <dl className={cn('grid gap-3 sm:grid-cols-2', className)} {...props} />
  );
}

interface MetadataItemProps extends HTMLAttributes<HTMLDivElement> {
  label: string;
  value: ReactNode;
  icon?: LucideIcon;
}

export function MetadataItem({
  className,
  icon: Icon,
  label,
  value,
  ...props
}: MetadataItemProps) {
  return (
    <div
      className={cn(
        'bg-surface-subtle/70 border-border/60 min-w-0 rounded-xl border p-4',
        className,
      )}
      {...props}
    >
      <dt className="text-muted-foreground flex items-center gap-2 text-xs font-medium">
        {Icon ? <Icon aria-hidden="true" className="size-4" /> : null}
        {label}
      </dt>
      <dd className="mt-2 text-sm font-medium break-words">{value}</dd>
    </div>
  );
}
