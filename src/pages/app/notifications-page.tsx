import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowUpRight, Bell, Check, CheckCheck, Clock } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { PageSkeleton } from '@/components/common/loading-state';
import { PageHeader } from '@/components/common/page-header';
import { Pagination } from '@/components/common/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/hooks/use-auth';
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  notificationKeys,
} from '@/features/notifications/api/notification-api';
import {
  emailStatusVisual,
  notificationActionPath,
  notificationTypeVisual,
} from '@/features/notifications/utils/notification-ux';
import { formatDateTime } from '@/lib/formatters/date';
import { toneIconBoxClass, toneTextClass } from '@/lib/status-tone';
import { cn } from '@/lib/utils';

export function NotificationsPage() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const requestedPage = Number(params.get('page') ?? 1);
  const page =
    Number.isInteger(requestedPage) &&
    requestedPage >= 1 &&
    requestedPage <= 10000
      ? requestedPage
      : 1;
  const client = useQueryClient();
  const query = useQuery({
    queryKey: notificationKeys.list(user?.id ?? '', page, 20),
    queryFn: () => listNotifications(page),
    enabled: Boolean(user),
    refetchInterval: 30_000,
  });
  const read = useMutation({
    mutationFn: (id?: string) =>
      id ? markNotificationRead(id) : markAllNotificationsRead(),
    onSuccess: () =>
      client.invalidateQueries({
        queryKey: notificationKeys.all(user?.id ?? ''),
      }),
    onError: () => toast.error('Không thể đánh dấu đã đọc. Vui lòng thử lại.'),
  });
  if (query.isPending) return <PageSkeleton />;
  if (query.isError)
    return (
      <ErrorState
        message="Không thể tải thông báo của bạn."
        onRetry={() => void query.refetch()}
      />
    );
  return (
    <div className="space-y-6">
      <PageHeader
        title="Thông báo"
        description="Nhắc ký, hoàn tất ký và hết hạn của hợp đồng/phụ lục. Trạng thái email được theo dõi riêng với thông báo trên web."
        actions={
          <Button
            variant="outline"
            disabled={!query.data.unreadCount || read.isPending}
            onClick={() => read.mutate(undefined)}
          >
            <CheckCheck aria-hidden="true" />
            Đánh dấu tất cả đã đọc
          </Button>
        }
      />
      <div
        aria-live="polite"
        className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm"
      >
        <Badge
          variant={query.data.unreadCount ? 'default' : 'secondary'}
          className={
            query.data.unreadCount
              ? 'bg-primary/10 text-primary border-primary/20'
              : undefined
          }
        >
          <Bell aria-hidden="true" />
          {query.data.unreadCount} thông báo chưa đọc
        </Badge>
        <span className="text-muted-foreground">
          Hoàn tất ký không đồng nghĩa đã ghi nhận blockchain.
        </span>
      </div>
      {!query.data.items.length ? (
        <EmptyState
          icon={Bell}
          title="Chưa có thông báo trên trang này"
          description="Thông báo mới sẽ xuất hiện khi có lời nhắc, ký hoàn tất hoặc hồ sơ hết hạn."
        />
      ) : (
        <div className="space-y-3">
          {query.data.items.map((item) => {
            const path = notificationActionPath(item.actionPath);
            const unread = !item.readAt;
            const type = notificationTypeVisual(item.type);
            const TypeIcon = type.icon;
            const email = emailStatusVisual(item.status);
            const EmailIcon = email.icon;
            return (
              <article
                key={item.id}
                className={cn(
                  'flex gap-4 rounded-xl border p-4 transition-colors sm:p-5',
                  unread
                    ? 'bg-card border-primary/20 shadow-[inset_3px_0_0_var(--color-primary)]'
                    : 'bg-surface-subtle/60',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex size-10 shrink-0 items-center justify-center rounded-xl ring-1',
                    toneIconBoxClass[type.tone],
                    !unread && 'opacity-75',
                  )}
                  title={type.label}
                >
                  <TypeIcon className="size-5" />
                </span>
                <div className="min-w-0 flex-1 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h2
                      className={cn(
                        unread
                          ? 'font-semibold'
                          : 'text-muted-foreground font-medium',
                      )}
                    >
                      <span className="sr-only">{type.label}: </span>
                      {item.title}
                    </h2>
                    {unread ? (
                      <Badge>
                        <span
                          aria-hidden="true"
                          className="size-1.5 rounded-full bg-current"
                        />
                        Chưa đọc
                      </Badge>
                    ) : (
                      <Badge variant="secondary">
                        <Check aria-hidden="true" />
                        Đã đọc
                      </Badge>
                    )}
                  </div>
                  <p
                    className={cn(
                      'text-sm leading-6 whitespace-pre-wrap',
                      !unread && 'text-muted-foreground',
                    )}
                  >
                    {item.body}
                  </p>
                  <p className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock aria-hidden="true" className="size-3.5" />
                      {formatDateTime(item.createdAt)}
                    </span>
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5',
                        toneTextClass[email.tone],
                      )}
                    >
                      <EmailIcon aria-hidden="true" className="size-3.5" />
                      {email.label}
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {path ? (
                      <Button asChild size="sm" variant="outline">
                        <Link
                          to={path}
                          onClick={() => {
                            if (unread) read.mutate(item.id);
                          }}
                        >
                          Mở tài liệu / lượt ký
                          <ArrowUpRight aria-hidden="true" />
                        </Link>
                      </Button>
                    ) : null}
                    {unread ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={read.isPending}
                        onClick={() => read.mutate(item.id)}
                      >
                        <Check aria-hidden="true" />
                        Đánh dấu đã đọc
                      </Button>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
      <Pagination
        page={page}
        total={query.data.total}
        totalPages={query.data.totalPages}
        itemLabel="thông báo"
        onPageChange={(next) => setParams({ page: String(next) })}
      />
    </div>
  );
}
