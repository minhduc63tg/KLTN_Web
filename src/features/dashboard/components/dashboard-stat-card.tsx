import { ArrowRight, RefreshCw, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { toneIconBoxClass, type StatusTone } from '@/lib/status-tone';
import { cn } from '@/lib/utils';

interface DashboardStatCardProps {
  label: string;
  value?: number;
  description: string;
  href: string;
  linkLabel: string;
  icon: LucideIcon;
  tone?: StatusTone;
  /** Draws attention to the card (accent border + tinted value). */
  highlight?: boolean;
  isPending?: boolean;
  isError?: boolean;
  onRetry?: () => void;
}

export function DashboardStatCard({
  label,
  value,
  description,
  href,
  linkLabel,
  icon: Icon,
  tone = 'primary',
  highlight = false,
  isPending = false,
  isError = false,
  onRetry,
}: DashboardStatCardProps) {
  return (
    <Card
      className={cn(
        'group focus-within:border-primary/30 hover:border-primary/20 relative transition-[border-color,box-shadow] hover:shadow-[0_8px_30px_rgba(15,23,42,0.06)]',
        highlight && 'border-warning/45 bg-warning-soft/30',
      )}
    >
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
            <p
              className={cn(
                'mt-2 text-3xl font-semibold tracking-[-0.04em]',
                highlight && 'text-warning-foreground',
              )}
            >
              {value ?? 0}
            </p>
          )}
        </div>
        <div
          className={cn(
            'flex size-11 shrink-0 items-center justify-center rounded-xl ring-1',
            toneIconBoxClass[tone],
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
            className="relative z-10 mt-3"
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
            <Link
              className="after:absolute after:inset-0 after:rounded-2xl"
              to={href}
            >
              {linkLabel}
              <ArrowRight
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
