import { DatabaseZap, LoaderCircle } from 'lucide-react';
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

import { getAnchorErrorPresentation } from '../utils/blockchain-error-message';

interface AnchorDocumentDialogProps {
  disabled?: boolean;
  disabledReason?: string;
  documentLabel: string;
  reanchorReason?: string;
  isPending: boolean;
  onAnchor: () => Promise<void>;
}

export function AnchorDocumentDialog({
  disabled = false,
  disabledReason,
  documentLabel,
  reanchorReason,
  isPending,
  onAnchor,
}: AnchorDocumentDialogProps) {
  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleAnchor = async () => {
    setErrorMessage(null);
    try {
      await onAnchor();
      setOpen(false);
    } catch (error) {
      setErrorMessage(getAnchorErrorPresentation(error).message);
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
          <Button
            disabled={disabled || isPending || Boolean(disabledReason)}
            type="button"
          >
            <DatabaseZap aria-hidden="true" />
            Ghi nhận blockchain
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Ghi nhận {documentLabel} trên blockchain?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Hệ thống sẽ dùng SHA-256 đã lưu của tài liệu để tạo Merkle root và
              gửi giao dịch. Nội dung tài liệu không được đưa trực tiếp lên
              blockchain.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <Alert>
            <AlertTitle>
              {reanchorReason
                ? 'Tạo lần ghi nhận mới, giữ lịch sử cũ'
                : 'Giao dịch không nên được gửi lặp lại'}
            </AlertTitle>
            <AlertDescription>
              {reanchorReason ??
                'Quá trình xác nhận có thể kéo dài. Nếu kết nối hết thời gian chờ, hãy dùng chức năng xác minh trước khi thử lại.'}
            </AlertDescription>
          </Alert>

          <OperationError message={errorMessage} />

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Huỷ</AlertDialogCancel>
            <AlertDialogAction
              disabled={isPending}
              onClick={(event) => {
                event.preventDefault();
                void handleAnchor();
              }}
            >
              {isPending ? (
                <LoaderCircle aria-hidden="true" className="animate-spin" />
              ) : (
                <DatabaseZap aria-hidden="true" />
              )}
              {isPending ? 'Đang gửi giao dịch…' : 'Xác nhận ghi nhận'}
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
