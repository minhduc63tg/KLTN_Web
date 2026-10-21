import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BellRing, LoaderCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { ErrorState } from '@/components/common/error-state';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { formatDateTime } from '@/lib/formatters/date';
import {
  getReminderOverview,
  notificationKeys,
  remindSigner,
  type ReminderItem,
} from '../api/notification-api';
import {
  emailStatusLabel,
  notificationErrorMessage,
  reminderDisabledReason,
} from '../utils/notification-ux';

export function ReminderPanel({
  kind,
  documentId,
}: {
  kind: 'contract' | 'appendix';
  documentId: string;
}) {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: notificationKeys.reminders(kind, documentId),
    queryFn: () => getReminderOverview(kind, documentId),
    refetchInterval: 30_000,
  });
  const mutation = useMutation({ mutationFn: remindSigner });
  const [selected, setSelected] = useState<ReminderItem | null>(null);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 10_000);
    return () => window.clearInterval(timer);
  }, []);
  const confirm = async () => {
    if (!selected) return;
    try {
      await mutation.mutateAsync(selected.signerId);
      toast.success('Đã xếp hàng nhắc ký. Email chưa được xác nhận gửi ngay.');
      setSelected(null);
    } catch (error) {
      toast.error(notificationErrorMessage(error));
    } finally {
      await client.invalidateQueries({
        queryKey: notificationKeys.reminders(kind, documentId),
      });
    }
  };
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BellRing aria-hidden="true" className="size-5" />
          Nhắc ký
        </CardTitle>
        <CardDescription>
          Hệ thống tự nhắc khi yêu cầu chưa có tiến triển trong ít nhất 24 giờ.
          Bạn cũng có thể nhắc thủ công, tối đa một lần/người/24 giờ tính từ lúc
          xếp hàng. Không thay liên kết mời và OTP.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {query.isPending ? (
          <p role="status" className="text-muted-foreground text-sm">
            Đang tải trạng thái nhắc ký…
          </p>
        ) : query.isError ? (
          <ErrorState
            message="Không thể tải trạng thái nhắc ký."
            onRetry={() => void query.refetch()}
          />
        ) : (
          <>
            {!query.data.emailEnabled ? (
              <Alert>
                <AlertTitle>Email hiện chưa bật</AlertTitle>
                <AlertDescription>
                  Lời nhắc chỉ được lưu trong hàng đợi/hộp thông báo. Quản trị
                  viên cần bật worker và cấu hình Resend để gửi email; không nên
                  coi trạng thái chờ là đã gửi.
                </AlertDescription>
              </Alert>
            ) : null}
            {query.data.items.map((item) => {
              const blocked = reminderDisabledReason(item, now);
              return (
                <div
                  key={item.signerId}
                  className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="font-medium">{item.fullName}</p>
                    <p className="text-muted-foreground text-xs break-all">
                      {item.email}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      {item.latest
                        ? emailStatusLabel(item.latest.status)
                        : 'Chưa xếp hàng nhắc ký'}
                    </p>
                    {item.nextAllowedAt &&
                    Date.parse(item.nextAllowedAt) > now ? (
                      <p className="text-muted-foreground text-xs">
                        Có thể nhắc lại từ {formatDateTime(item.nextAllowedAt)}
                      </p>
                    ) : null}
                    {blocked ? (
                      <p className="text-muted-foreground text-xs">{blocked}</p>
                    ) : null}
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={Boolean(blocked) || mutation.isPending}
                    onClick={() => setSelected(item)}
                  >
                    Nhắc ký
                  </Button>
                </div>
              );
            })}
          </>
        )}
        <AlertDialog
          open={Boolean(selected)}
          onOpenChange={(open) => {
            if (!open && !mutation.isPending) setSelected(null);
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Nhắc {selected?.fullName} ký?</AlertDialogTitle>
              <AlertDialogDescription>
                Hệ thống sẽ xếp hàng thông báo tới {selected?.email}. Chỉ người
                còn chờ ký mới được nhắc. Sau khi xếp hàng, bạn phải chờ 24 giờ
                để nhắc lại.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={mutation.isPending}>
                Quay lại
              </AlertDialogCancel>
              <AlertDialogAction
                disabled={mutation.isPending}
                onClick={(event) => {
                  event.preventDefault();
                  void confirm();
                }}
              >
                {mutation.isPending ? (
                  <LoaderCircle aria-hidden="true" className="animate-spin" />
                ) : null}
                {mutation.isPending ? 'Đang xếp hàng…' : 'Xếp hàng nhắc ký'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
}
