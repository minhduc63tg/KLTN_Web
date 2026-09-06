import { LoaderCircle } from 'lucide-react';

import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface LoadingStateProps {
  label?: string;
  className?: string;
}

export function LoadingState({
  label = 'Đang tải dữ liệu',
  className,
}: LoadingStateProps) {
  return (
    <div
      className={cn('flex min-h-48 items-center justify-center', className)}
      role="status"
    >
      <LoaderCircle
        aria-hidden="true"
        className="text-primary size-6 animate-spin"
      />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="space-y-7" role="status">
      <span className="sr-only">Đang tải trang</span>
      <div className="space-y-3">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-9 w-60 max-w-full" />
        <Skeleton className="h-4 w-full max-w-lg" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton className="h-32 rounded-2xl" key={index} />
        ))}
      </div>
      <div className="bg-card overflow-hidden rounded-2xl border">
        <Skeleton className="h-12 rounded-none" />
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            className="grid grid-cols-[minmax(0,1.5fr)_minmax(8rem,0.75fr)] gap-8 border-t px-5 py-4"
            key={index}
          >
            <div className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-4 w-full max-w-64" />
            </div>
            <Skeleton className="h-6 w-24 justify-self-end" />
          </div>
        ))}
      </div>
    </div>
  );
}
