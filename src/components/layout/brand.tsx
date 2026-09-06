import { FileCheck2 } from 'lucide-react';

import { cn } from '@/lib/utils';

interface BrandProps {
  compact?: boolean;
  className?: string;
}

export function Brand({ compact = false, className }: BrandProps) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <span className="bg-primary text-primary-foreground ring-primary/15 relative flex size-10 shrink-0 items-center justify-center rounded-xl shadow-[0_6px_18px_rgba(37,99,235,0.22)] ring-1 ring-offset-2 ring-offset-transparent">
        <FileCheck2 aria-hidden="true" className="size-5" />
        <span
          aria-hidden="true"
          className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-current bg-emerald-400"
        />
      </span>
      {compact ? null : (
        <span className="min-w-0">
          <span className="block truncate text-[0.9375rem] font-bold tracking-[-0.02em]">
            ContractHub
          </span>
          <span className="text-muted-foreground block truncate text-[0.6875rem] font-medium tracking-wide">
            Hợp đồng điện tử
          </span>
        </span>
      )}
    </div>
  );
}
