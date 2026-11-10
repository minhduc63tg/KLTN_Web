import { ChevronDown, type LucideIcon } from 'lucide-react';
import type { SelectHTMLAttributes } from 'react';

import { Select } from '@/components/ui/select';
import { cn } from '@/lib/utils';

interface IconSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  icon: LucideIcon;
  /** Colour classes for the leading icon, e.g. "text-warning". */
  iconClassName?: string;
  /** Tints the control when a non-default value is selected. */
  active?: boolean;
  wrapperClassName?: string;
}

/** Native select with a coloured leading icon and a consistent chevron. */
export function IconSelect({
  icon: Icon,
  iconClassName,
  active = false,
  wrapperClassName,
  className,
  children,
  ...props
}: IconSelectProps) {
  return (
    <div className={cn('group relative min-w-0', wrapperClassName)}>
      <Icon
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2',
          iconClassName ?? 'text-muted-foreground',
        )}
      />
      <Select
        className={cn(
          'cursor-pointer appearance-none truncate pr-10 pl-10',
          active &&
            'border-primary/40 bg-primary/[0.06] text-primary font-medium',
          className,
        )}
        {...props}
      >
        {children}
      </Select>
      <ChevronDown
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2',
          active ? 'text-primary' : 'text-muted-foreground',
        )}
      />
    </div>
  );
}
