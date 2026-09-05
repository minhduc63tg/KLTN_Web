import { FileCheck2 } from 'lucide-react';

import { cn } from '@/lib/utils';

interface BrandProps {
  compact?: boolean;
  className?: string;
}

export function Brand({ compact = false, className }: BrandProps) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <span className="bg-primary text-primary-foreground flex size-9 shrink-0 items-center justify-center rounded-lg shadow-sm">
        <FileCheck2 aria-hidden="true" className="size-5" />
      </span>
      {compact ? null : (
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold tracking-tight">
            ContractHub
          </span>
          <span className="text-muted-foreground block truncate text-xs">
            Quản lý hợp đồng điện tử
          </span>
        </span>
      )}
    </div>
  );
}
