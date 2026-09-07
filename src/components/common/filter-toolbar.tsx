import { RotateCcw, X } from 'lucide-react';
import type { PropsWithChildren } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface ActiveFilter {
  key: string;
  label: string;
  onRemove: () => void;
}

interface FilterToolbarProps extends PropsWithChildren {
  ariaLabel: string;
  activeFilters?: ActiveFilter[];
  controlsClassName?: string;
  isFetching?: boolean;
  onClearAll?: () => void;
  resultLabel?: string;
}

export function FilterToolbar({
  ariaLabel,
  activeFilters = [],
  children,
  controlsClassName,
  isFetching = false,
  onClearAll,
  resultLabel,
}: FilterToolbarProps) {
  const hasFooter = activeFilters.length > 0 || resultLabel || isFetching;

  return (
    <section
      aria-label={ariaLabel}
      className="bg-card border-border/80 rounded-2xl border p-4 shadow-[0_1px_2px_rgba(15,23,42,0.025)]"
    >
      <div className={cn('grid gap-3', controlsClassName)}>{children}</div>
      {hasFooter ? (
        <div className="border-border/70 mt-4 flex flex-col gap-3 border-t pt-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {activeFilters.map((filter) => (
              <Button
                aria-label={`Xoá bộ lọc ${filter.label}`}
                className="h-8 max-w-full gap-1.5 rounded-full px-3 text-xs font-medium"
                key={filter.key}
                onClick={filter.onRemove}
                size="sm"
                type="button"
                variant="secondary"
              >
                <span className="truncate">{filter.label}</span>
                <X aria-hidden="true" className="size-3.5" />
              </Button>
            ))}
            {activeFilters.length > 1 && onClearAll ? (
              <Button
                className="h-8 px-2 text-xs"
                onClick={onClearAll}
                size="sm"
                type="button"
                variant="ghost"
              >
                <RotateCcw aria-hidden="true" />
                Xoá tất cả
              </Button>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {isFetching ? (
              <span
                className="text-primary flex items-center gap-2 text-xs font-medium"
                role="status"
              >
                <span className="bg-primary size-1.5 animate-pulse rounded-full" />
                Đang cập nhật…
              </span>
            ) : resultLabel ? (
              <span
                aria-live="polite"
                className="text-muted-foreground text-xs"
              >
                {resultLabel}
              </span>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
