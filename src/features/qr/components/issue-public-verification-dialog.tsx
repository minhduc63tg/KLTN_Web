import { LoaderCircle, QrCode, RotateCw, ShieldOff } from 'lucide-react';
import { useState } from 'react';

import { OperationError } from '@/components/common/operation-error';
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
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { getQrErrorMessage } from '../utils/qr-error-message';

export type QrPublicationAction =
  'ISSUE' | 'UPGRADE' | 'ROTATE' | 'REPUBLISH' | 'REVOKE';

const copy = {
  ISSUE: {
    label: 'Phát hành mã QR',
    title: 'Phát hành mã QR công khai?',
    warning: 'Mã dùng lâu dài',
    description:
      'Mã không tự hết hạn. Bạn có thể xem hoặc tải lại cùng QR khi quay lại trang. Ai có liên kết đều xem được metadata và kết quả xác minh.',
  },
  UPGRADE: {
    label: 'Tạo bản QR để xem lại',
    title: 'Tạo bản QR có thể xem lại?',
    warning: 'Giữ nguyên liên kết cũ',
    description:
      'Mã cũ chỉ được lưu dưới dạng hash nên không thể dựng lại ảnh QR. Hệ thống tạo thêm một liên kết ổn định để xem/tải lại; QR đã gửi hoặc in trước đây vẫn hoạt động.',
  },
  ROTATE: {
    label: 'Thay mã QR',
    title: 'Thay mã QR hiện tại?',
    warning: 'Tất cả liên kết cũ sẽ mất hiệu lực',
    description:
      'QR và liên kết cũ, kể cả mã trước bản cập nhật và bản đã in, sẽ không còn dùng được. Bạn cần gửi mã mới cho người nhận. File, chữ ký và bằng chứng blockchain không thay đổi.',
  },
  REPUBLISH: {
    label: 'Phát hành mã mới',
    title: 'Phát hành mã mới sau thu hồi?',
    warning: 'Không khôi phục mã đã thu hồi',
    description:
      'Hệ thống tạo mã công khai mới. Tất cả QR và liên kết đã thu hồi vẫn bị vô hiệu hóa; hãy chia sẻ mã mới với người nhận.',
  },
  REVOKE: {
    label: 'Thu hồi QR',
    title: 'Thu hồi xác minh công khai?',
    warning: 'Ngừng truy cập qua tất cả QR đã phát hành',
    description:
      'Tất cả QR và liên kết hiện tại của tài liệu này sẽ ngừng hoạt động. Thu hồi không xóa hợp đồng, file, chữ ký hay bằng chứng blockchain, không hủy hợp đồng và không thu hồi dữ liệu người nhận đã xem/lưu trước đó.',
  },
} as const;

export function IssuePublicVerificationDialog({
  action,
  documentLabel,
  revision,
  isPending,
  onConfirm,
}: {
  action: QrPublicationAction;
  documentLabel: string;
  revision: number | null;
  isPending: boolean;
  onConfirm: (revision: number | null) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [confirmedRevision, setConfirmedRevision] = useState<number | null>(
    null,
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const text = copy[action];
  const Icon =
    action === 'REVOKE' ? ShieldOff : action === 'ROTATE' ? RotateCw : QrCode;

  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (isPending) return;
        setOpen(nextOpen);
        setErrorMessage(null);
        if (nextOpen) setConfirmedRevision(revision);
      }}
    >
      <AlertDialogTrigger asChild>
        <Button
          disabled={isPending}
          type="button"
          variant={action === 'REVOKE' ? 'destructive' : 'outline'}
        >
          <Icon aria-hidden="true" />
          {text.label}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{text.title}</AlertDialogTitle>
          <AlertDialogDescription>
            Áp dụng cho {documentLabel}.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <Alert
          className={
            action === 'REVOKE' || action === 'ROTATE'
              ? 'border-warning/25 bg-warning-soft/70'
              : undefined
          }
        >
          <AlertTitle>{text.warning}</AlertTitle>
          <AlertDescription>{text.description}</AlertDescription>
        </Alert>
        <OperationError message={errorMessage} />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Huỷ</AlertDialogCancel>
          <AlertDialogAction
            disabled={isPending}
            onClick={(event) => {
              event.preventDefault();
              setErrorMessage(null);
              void onConfirm(confirmedRevision)
                .then(() => setOpen(false))
                .catch((error: unknown) =>
                  setErrorMessage(getQrErrorMessage(error)),
                );
            }}
          >
            {isPending ? (
              <LoaderCircle aria-hidden="true" className="animate-spin" />
            ) : (
              <Icon aria-hidden="true" />
            )}
            {isPending ? 'Đang xử lý…' : text.label}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
