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

interface PageSkeletonProps {
  variant?: 'list' | 'detail' | 'form';
}

export function PageSkeleton({ variant = 'list' }: PageSkeletonProps) {
  return (
    <div className="space-y-7" role="status">
      <span className="sr-only">Đang tải trang</span>
      <div className="space-y-3">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-9 w-60 max-w-full" />
        <Skeleton className="h-4 w-full max-w-lg" />
      </div>
      {variant === 'form' ? <FormSkeleton /> : null}
      {variant === 'detail' ? <DetailSkeleton /> : null}
      {variant === 'list' ? <ListSkeleton /> : null}
    </div>
  );
}

function ListSkeleton() {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton className="h-32 rounded-2xl" key={index} />
        ))}
      </div>
      <div className="bg-card overflow-hidden rounded-2xl border">
        <Skeleton className="h-12 rounded-none" />
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            className="grid grid-cols-[minmax(0,1.5fr)_minmax(6rem,0.75fr)] gap-4 border-t px-5 py-4 sm:gap-8"
            key={index}
          >
            <div className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-4 w-full max-w-64" />
            </div>
            <Skeleton className="h-6 w-20 justify-self-end sm:w-24" />
          </div>
        ))}
      </div>
    </>
  );
}

function DetailSkeleton() {
  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(18rem,1fr)]">
      <div className="bg-card space-y-5 rounded-2xl border p-5 sm:p-6">
        <Skeleton className="h-6 w-44" />
        <div className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton className="h-24 rounded-xl" key={index} />
          ))}
        </div>
      </div>
      <Skeleton className="h-52 rounded-2xl" />
    </div>
  );
}

function FormSkeleton() {
  return (
    <div className="bg-card space-y-5 rounded-2xl border p-5 sm:p-6">
      <Skeleton className="h-6 w-48" />
      <Skeleton className="h-4 w-full max-w-md" />
      <Skeleton className="h-44 rounded-xl" />
      <Skeleton className="h-36 rounded-xl" />
      <div className="flex justify-end gap-3">
        <Skeleton className="h-10 w-24" />
        <Skeleton className="h-10 w-32" />
      </div>
    </div>
  );
}
