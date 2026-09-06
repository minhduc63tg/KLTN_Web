import { LoaderCircle, Send } from 'lucide-react';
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
import { Button } from '@/components/ui/button';

import { getSignerErrorMessage } from '../utils/signer-error-message';

interface StartSigningDialogProps {
  documentLabel: string;
  disabledReason?: string;
  isPending: boolean;
  onStart: () => Promise<void>;
}

export function StartSigningDialog({
  documentLabel,
  disabledReason,
  isPending,
  onStart,
}: StartSigningDialogProps) {
  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleStart = async () => {
    setErrorMessage(null);
    try {
      await onStart();
      setOpen(false);
    } catch (error) {
      setErrorMessage(
        getSignerErrorMessage(error, `Không thể mở ${documentLabel} để ký.`),
      );
    }
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <AlertDialog
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen);
          if (!nextOpen) setErrorMessage(null);
        }}
        open={open}
      >
        <AlertDialogTrigger asChild>
          <Button disabled={Boolean(disabledReason)} type="button">
            <Send aria-hidden="true" />
            Bắt đầu ký
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Mở {documentLabel} để ký?</AlertDialogTitle>
            <AlertDialogDescription>
              Backend sẽ khoá bản nháp và chuyển tài liệu sang trạng thái chờ
              ký. Sau đó danh sách người ký và nội dung tài liệu không thể thay
              đổi theo workflow hiện tại.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <OperationError message={errorMessage} />
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Huỷ</AlertDialogCancel>
            <AlertDialogAction
              disabled={isPending}
              onClick={(event) => {
                event.preventDefault();
                void handleStart();
              }}
            >
              {isPending ? (
                <LoaderCircle aria-hidden="true" className="animate-spin" />
              ) : (
                <Send aria-hidden="true" />
              )}
              {isPending ? 'Đang bắt đầu…' : 'Xác nhận bắt đầu'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {disabledReason ? (
        <p className="text-muted-foreground max-w-xs text-right text-xs">
          {disabledReason}
        </p>
      ) : null}
    </div>
  );
}
