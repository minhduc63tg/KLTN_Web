import { useQuery } from '@tanstack/react-query';
import { Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { listNotifications, notificationKeys } from '../api/notification-api';

export function NotificationBell() {
  const { user } = useAuth();
  const query = useQuery({
    queryKey: notificationKeys.list(user?.id ?? '', 1, 1),
    queryFn: () => listNotifications(1, 1),
    enabled: Boolean(user),
    refetchInterval: 30_000,
  });
  const count = query.data?.unreadCount;
  const label = query.isError
    ? 'Thông báo — không thể tải số chưa đọc'
    : count === undefined
      ? 'Mở thông báo'
      : `Thông báo: ${count} chưa đọc`;
  return (
    <Button asChild variant="ghost" size="icon" className="relative shrink-0">
      <Link aria-label={label} title={label} to="/app/notifications">
        <Bell aria-hidden="true" />
        {count ? (
          <span
            aria-hidden="true"
            className="bg-primary text-primary-foreground absolute -top-1 -right-1 rounded-full px-1.5 text-[10px]"
          >
            {count > 99 ? '99+' : count}
          </span>
        ) : query.isError ? (
          <span aria-hidden="true">!</span>
        ) : null}
      </Link>
    </Button>
  );
}
