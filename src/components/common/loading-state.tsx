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
    <div className="space-y-6" role="status">
      <span className="sr-only">Đang tải trang</span>
      <div className="space-y-2">
        <Skeleton className="h-8 w-52" />
        <Skeleton className="h-4 w-full max-w-md" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton className="h-36 rounded-xl" key={index} />
        ))}
      </div>
      <Skeleton className="h-72 rounded-xl" />
    </div>
  );
}
