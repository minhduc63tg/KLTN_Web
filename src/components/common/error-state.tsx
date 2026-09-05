import { AlertTriangle } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ErrorStateProps {
  title?: string;
  message?: string;
  retryLabel?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = 'Không thể tải nội dung',
  message = 'Đã xảy ra lỗi. Vui lòng thử lại sau.',
  retryLabel = 'Thử lại',
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        'bg-card flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed px-6 py-12 text-center',
        className,
      )}
      role="alert"
    >
      <div className="bg-destructive/10 text-destructive mb-4 flex size-11 items-center justify-center rounded-full">
        <AlertTriangle aria-hidden="true" className="size-5" />
      </div>
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="text-muted-foreground mt-2 max-w-md text-sm leading-6">
        {message}
      </p>
      {onRetry ? (
        <Button
          className="mt-6"
          onClick={onRetry}
          type="button"
          variant="outline"
        >
          {retryLabel}
        </Button>
      ) : null}
    </div>
  );
}
