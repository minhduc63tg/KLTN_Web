import { ChevronRight, LayoutDashboard } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

import { cn } from '@/lib/utils';

import { getRouteBreadcrumbs } from './route-context';

interface AppBreadcrumbsProps {
  compact?: boolean;
  className?: string;
}

export function AppBreadcrumbs({
  compact = false,
  className,
}: AppBreadcrumbsProps) {
  const { pathname } = useLocation();
  const items = getRouteBreadcrumbs(pathname);
  const current = items.at(-1)?.label ?? 'ContractHub';

  if (compact) {
    return (
      <p className={cn('truncate text-sm font-semibold', className)}>
        {current}
      </p>
    );
  }

  return (
    <nav
      aria-label="Đường dẫn trang"
      className={cn(
        'text-muted-foreground flex min-w-0 items-center gap-1.5 text-sm',
        className,
      )}
    >
      {pathname === '/app/dashboard' ? (
        <span
          aria-current="page"
          className="text-foreground flex items-center gap-2 font-semibold"
        >
          <LayoutDashboard aria-hidden="true" className="size-4" />
          Tổng quan
        </span>
      ) : (
        <>
          <Link
            aria-label="Về trang tổng quan"
            className="hover:bg-accent hover:text-foreground flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors"
            to="/app/dashboard"
          >
            <LayoutDashboard aria-hidden="true" className="size-4" />
          </Link>
          {items.map((item, index) => {
            const isCurrent = index === items.length - 1;
            return (
              <span
                className="flex min-w-0 items-center gap-1.5"
                key={`${item.label}:${index}`}
              >
                <ChevronRight
                  aria-hidden="true"
                  className="size-3.5 shrink-0 opacity-60"
                />
                {item.to && !isCurrent ? (
                  <Link
                    className="hover:text-foreground max-w-40 truncate rounded-sm transition-colors"
                    to={item.to}
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span
                    aria-current={isCurrent ? 'page' : undefined}
                    className={cn(
                      'max-w-44 truncate',
                      isCurrent && 'text-foreground font-semibold',
                    )}
                  >
                    {item.label}
                  </span>
                )}
              </span>
            );
          })}
        </>
      )}
    </nav>
  );
}
