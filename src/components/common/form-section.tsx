import type { LucideIcon } from 'lucide-react';
import type { HTMLAttributes, ReactNode } from 'react';

import { cn } from '@/lib/utils';

interface FormSectionProps extends HTMLAttributes<HTMLElement> {
  title: string;
  description?: string;
  icon?: LucideIcon;
  children: ReactNode;
}

export function FormSection({
  children,
  className,
  description,
  icon: Icon,
  title,
  ...props
}: FormSectionProps) {
  return (
    <section
      className={cn(
        'bg-surface-subtle/45 border-border/70 rounded-xl border p-4 sm:p-5',
        className,
      )}
      {...props}
    >
      <div className="mb-5 flex items-start gap-3">
        {Icon ? (
          <span className="bg-primary/10 text-primary ring-primary/10 flex size-9 shrink-0 items-center justify-center rounded-lg ring-1">
            <Icon aria-hidden="true" className="size-4" />
          </span>
        ) : null}
        <div>
          <h3 className="font-semibold">{title}</h3>
          {description ? (
            <p className="text-muted-foreground mt-1 text-sm leading-5">
              {description}
            </p>
          ) : null}
        </div>
      </div>
      {children}
    </section>
  );
}
