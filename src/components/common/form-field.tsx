import type { PropsWithChildren } from 'react';

import { cn } from '@/lib/utils';

interface FormFieldProps extends PropsWithChildren {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  className?: string;
}

export function FormField({
  id,
  label,
  error,
  hint,
  className,
  children,
}: FormFieldProps) {
  const descriptionId = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className={cn('space-y-2', className)}>
      <label className="text-sm font-medium" htmlFor={id}>
        {label}
      </label>
      {children}
      {error ? (
        <p className="text-destructive text-xs leading-5" id={descriptionId}>
          {error}
        </p>
      ) : hint ? (
        <p
          className="text-muted-foreground text-xs leading-5"
          id={descriptionId}
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
}
