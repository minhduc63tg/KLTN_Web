import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell } from 'lucide-react';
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
  emailStatusLabel,
  notificationActionPath,
} from '@/features/notifications/utils/notification-ux';
import { formatDateTime } from '@/lib/formatters/date';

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
            Đánh dấu tất cả đã đọc
          </Button>
        }
      />
      <p aria-live="polite" className="text-muted-foreground text-sm">
        {query.data.unreadCount} thông báo chưa đọc. Hoàn tất ký không đồng
        nghĩa đã ghi nhận blockchain.
      </p>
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
            return (
              <article
                key={item.id}
                className="bg-card space-y-3 rounded-xl border p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className="font-semibold">{item.title}</h2>
                  <Badge variant={item.readAt ? 'secondary' : 'default'}>
                    {item.readAt ? 'Đã đọc' : 'Chưa đọc'}
                  </Badge>
                </div>
                <p className="text-sm leading-6 whitespace-pre-wrap">
                  {item.body}
                </p>
                <p className="text-muted-foreground text-xs">
                  {formatDateTime(item.createdAt)} ·{' '}
                  {emailStatusLabel(item.status)}
                </p>
                <div className="flex flex-wrap gap-2">
                  {path ? (
                    <Button asChild size="sm" variant="outline">
                      <Link
                        to={path}
                        onClick={() => {
                          if (!item.readAt) read.mutate(item.id);
                        }}
                      >
                        Mở tài liệu / lượt ký
                      </Link>
                    </Button>
                  ) : null}
                  {!item.readAt ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={read.isPending}
                      onClick={() => read.mutate(item.id)}
                    >
                      Đánh dấu đã đọc
                    </Button>
                  ) : null}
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
