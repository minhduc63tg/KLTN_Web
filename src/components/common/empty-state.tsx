import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'bg-surface border-border flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-12 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]',
        className,
      )}
    >
      <div className="bg-primary/10 text-primary ring-primary/10 mb-4 flex size-12 items-center justify-center rounded-2xl ring-1">
        <Icon aria-hidden="true" className="size-5.5" />
      </div>
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      <p className="text-muted-foreground mt-2 max-w-md text-sm leading-6">
        {description}
      </p>
      {action ? (
        <div className="mt-6 flex flex-wrap justify-center">{action}</div>
      ) : null}
    </div>
  );
}
