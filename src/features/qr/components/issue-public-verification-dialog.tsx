import { LoaderCircle, QrCode, RotateCw } from 'lucide-react';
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

interface IssuePublicVerificationDialogProps {
  documentLabel: string;
  hasIssuedResult: boolean;
  isPending: boolean;
  onIssue: () => Promise<void>;
}

export function IssuePublicVerificationDialog({
  documentLabel,
  hasIssuedResult,
  isPending,
  onIssue,
}: IssuePublicVerificationDialogProps) {
  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleIssue = async () => {
    setErrorMessage(null);
    try {
      await onIssue();
      setOpen(false);
    } catch (error) {
      setErrorMessage(getQrErrorMessage(error));
    }
  };

  return (
    <AlertDialog
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) setErrorMessage(null);
      }}
      open={open}
    >
      <AlertDialogTrigger asChild>
        <Button disabled={isPending} type="button" variant="outline">
          {hasIssuedResult ? (
            <RotateCw aria-hidden="true" />
          ) : (
            <QrCode aria-hidden="true" />
          )}
          {hasIssuedResult ? 'Thay mã QR' : 'Phát hành mã QR'}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {hasIssuedResult
              ? 'Thay mã QR hiện tại?'
              : 'Phát hành mã QR công khai?'}
          </AlertDialogTitle>
          <AlertDialogDescription>
            Hệ thống chỉ phát hành cho {documentLabel} thuộc tài khoản hiện tại
            và đã có anchor xác nhận.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <Alert className="border-warning/25 bg-warning-soft/70">
          <AlertTitle>Mã cũ sẽ mất hiệu lực</AlertTitle>
          <AlertDescription>
            Mỗi lần phát hành đều tạo mã mới. QR hoặc liên kết đã in, tải xuống
            hay chia sẻ trước đó sẽ không còn xác minh được.
          </AlertDescription>
        </Alert>

        <OperationError message={errorMessage} />

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Huỷ</AlertDialogCancel>
          <AlertDialogAction
            disabled={isPending}
            onClick={(event) => {
              event.preventDefault();
              void handleIssue();
            }}
          >
            {isPending ? (
              <LoaderCircle aria-hidden="true" className="animate-spin" />
            ) : hasIssuedResult ? (
              <RotateCw aria-hidden="true" />
            ) : (
              <QrCode aria-hidden="true" />
            )}
            {isPending ? 'Đang phát hành…' : 'Xác nhận phát hành'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
