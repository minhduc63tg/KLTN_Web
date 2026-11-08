import { useMutation } from '@tanstack/react-query';
import { LoaderCircle, Mail } from 'lucide-react';
import { useState } from 'react';
import { OperationError } from '@/components/common/operation-error';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { queueGuestFinalDocumentEmail } from '../api/guest-document-api';
import { ownerDeliveryErrorMessage } from '../utils/guest-document-ux';

export function GuestDocumentDeliveryButton({
  artifactId,
}: {
  artifactId: string;
}) {
  const [open, setOpen] = useState(false);
  const send = useMutation({
    mutationFn: () => queueGuestFinalDocumentEmail(artifactId),
    onSuccess: () => setOpen(false),
  });
  return (
    <div className="space-y-3">
      <AlertDialog
        open={open}
        onOpenChange={(value) => {
          if (!send.isPending) {
            setOpen(value);
            send.reset();
          }
        }}
      >
        <AlertDialogTrigger asChild>
          <Button variant="outline">
            <Mail aria-hidden="true" />
            Gửi bản cuối cho khách
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Gửi email nhận PDF ký cuối?</AlertDialogTitle>
            <AlertDialogDescription>
              Chỉ gửi cho guest đã ký đúng tài liệu này, qua email người ký đã
              lưu. Người nhận phải xác minh OTP để tải PDF và kiểm tra
              blockchain. Không gửi URL kho file trực tiếp, không yêu cầu ký
              lại. Mỗi người nhận có thời gian chờ 15 phút giữa hai lần xếp
              hàng.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <OperationError
            message={send.error ? ownerDeliveryErrorMessage(send.error) : null}
          />
          <AlertDialogFooter>
            <AlertDialogCancel disabled={send.isPending}>Hủy</AlertDialogCancel>
            <AlertDialogAction
              disabled={send.isPending}
              onClick={(event) => {
                event.preventDefault();
                send.mutate();
              }}
            >
              {send.isPending ? (
                <LoaderCircle aria-hidden="true" className="animate-spin" />
              ) : (
                <Mail aria-hidden="true" />
              )}
              Xếp hàng gửi email
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {send.data ? (
        <Alert role="status">
          <AlertTitle>
            {send.data.guestCount === 0
              ? 'Tài liệu này không có guest để gửi'
              : send.data.queuedCount
                ? `Đã xếp hàng ${send.data.queuedCount} email`
                : 'Email đã được xếp hàng gần đây'}
          </AlertTitle>
          <AlertDescription>
            {send.data.guestCount > 0
              ? 'Email được gửi qua hàng đợi, chưa phải xác nhận thư đã đến hộp thư. Các lượt trong thời gian chờ sẽ không bị gửi trùng. Worker và dịch vụ email cần được cấu hình hoạt động.'
              : 'Người ký có tài khoản dùng mục lịch sử ký trên web.'}
          </AlertDescription>
        </Alert>
      ) : null}
    </div>
  );
}
