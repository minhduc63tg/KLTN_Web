import { RefreshCw, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface DashboardStatCardProps {
  label: string;
  value?: number;
  description: string;
  href: string;
  linkLabel: string;
  icon: LucideIcon;
  tone?: 'primary' | 'info' | 'warning';
  isPending?: boolean;
  isError?: boolean;
  onRetry?: () => void;
}

const iconToneClasses = {
  primary: 'bg-primary/10 text-primary ring-primary/10',
  info: 'bg-info-soft text-info-foreground ring-info/10',
  warning: 'bg-warning-soft text-warning-foreground ring-warning/10',
} as const;

export function DashboardStatCard({
  label,
  value,
  description,
  href,
  linkLabel,
  icon: Icon,
  tone = 'primary',
  isPending = false,
  isError = false,
  onRetry,
}: DashboardStatCardProps) {
  return (
    <Card className="group hover:border-primary/20 transition-[border-color,box-shadow] hover:shadow-[0_8px_30px_rgba(15,23,42,0.06)]">
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div className="min-w-0">
          <CardTitle className="text-muted-foreground text-sm font-semibold tracking-normal">
            {label}
          </CardTitle>
          {isPending ? (
            <Skeleton className="mt-3 h-9 w-20" />
          ) : isError ? (
            <p className="text-destructive mt-3 text-sm font-semibold">
              Chưa tải được
            </p>
          ) : (
            <p className="mt-2 text-3xl font-semibold tracking-[-0.04em]">
              {value ?? 0}
            </p>
          )}
        </div>
        <div
          className={cn(
            'flex size-11 shrink-0 items-center justify-center rounded-xl ring-1',
            iconToneClasses[tone],
          )}
        >
          <Icon aria-hidden="true" className="size-5" />
        </div>
      </CardHeader>
      <CardContent className="mt-auto">
        <p className="text-muted-foreground min-h-10 text-xs leading-5">
          {isError
            ? 'Kiểm tra kết nối rồi thử tải lại widget này.'
            : description}
        </p>
        {isError && onRetry ? (
          <Button
            className="mt-3"
            onClick={onRetry}
            size="sm"
            type="button"
            variant="outline"
          >
            <RefreshCw aria-hidden="true" />
            Thử lại
          </Button>
        ) : (
          <Button asChild className="mt-3" variant="link">
            <Link to={href}>{linkLabel}</Link>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
