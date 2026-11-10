import { ListChecks, RotateCcw, X, type LucideIcon } from 'lucide-react';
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
  /** Icon shown in the result-count chip. */
  resultIcon?: LucideIcon;
}

export function FilterToolbar({
  ariaLabel,
  activeFilters = [],
  children,
  controlsClassName,
  isFetching = false,
  onClearAll,
  resultLabel,
  resultIcon: ResultIcon = ListChecks,
}: FilterToolbarProps) {
  const hasFooter = activeFilters.length > 0 || resultLabel || isFetching;

  return (
    <section
      aria-label={ariaLabel}
      className="border-border/80 from-card to-primary/[0.035] rounded-2xl border bg-gradient-to-br p-4 shadow-[0_1px_2px_rgba(15,23,42,0.025)]"
    >
      <div className={cn('grid gap-3', controlsClassName)}>{children}</div>
      {hasFooter ? (
        <div className="border-border/70 mt-4 flex flex-col gap-3 border-t pt-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {activeFilters.map((filter) => (
              <Button
                aria-label={`Xoá bộ lọc ${filter.label}`}
                className="border-primary/20 bg-primary/[0.07] text-primary hover:bg-primary/[0.12] hover:text-primary h-8 max-w-full gap-1.5 rounded-full border px-3 text-xs font-medium"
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
                className="border-primary/15 bg-primary/10 text-primary inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold"
              >
                <ResultIcon aria-hidden="true" className="size-3.5" />
                {resultLabel}
              </span>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
