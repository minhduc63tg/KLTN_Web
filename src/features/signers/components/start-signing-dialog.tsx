import { LoaderCircle, Send } from 'lucide-react';
import { useState } from 'react';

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

  const handleStart = async () => {
    try {
      await onStart();
      setOpen(false);
    } catch {
      // The manager keeps the dialog open and shows the normalized error toast.
    }
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <AlertDialog onOpenChange={setOpen} open={open}>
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
