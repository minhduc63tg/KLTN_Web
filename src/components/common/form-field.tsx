import { cloneElement, isValidElement, type PropsWithChildren } from 'react';

import { cn } from '@/lib/utils';

interface FormFieldProps extends PropsWithChildren {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  className?: string;
}

interface DescribedControlProps {
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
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
  const control = isValidElement<DescribedControlProps>(children)
    ? cloneElement(children, {
        'aria-describedby': children.props['aria-describedby'] ?? descriptionId,
        'aria-invalid':
          children.props['aria-invalid'] ?? (error ? true : undefined),
      })
    : children;

  return (
    <div className={cn('space-y-2.5', className)}>
      <label className="text-sm font-semibold" htmlFor={id}>
        {label}
      </label>
      {control}
      {error ? (
        <p
          className="text-destructive flex items-start gap-1.5 text-xs leading-5 font-medium"
          id={descriptionId}
          role="alert"
        >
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
