import { KeyRound, LoaderCircle } from 'lucide-react';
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

import type { Signer } from '../types/signer';
import { getSignerErrorMessage } from '../utils/signer-error-message';

interface RenewInvitationDialogProps {
  signer: Signer;
  isPending: boolean;
  onRenew: () => Promise<void>;
}

export function RenewInvitationDialog({
  signer,
  isPending,
  onRenew,
}: RenewInvitationDialogProps) {
  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleRenew = async () => {
    setErrorMessage(null);
    try {
      await onRenew();
      setOpen(false);
    } catch (error) {
      setErrorMessage(
        getSignerErrorMessage(error, 'Không thể tạo lại lời mời người ký.'),
      );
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
        <Button size="sm" type="button" variant="outline">
          <KeyRound aria-hidden="true" />
          Tạo lại lời mời
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            Tạo invitation token mới cho “{signer.fullName}”?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Token cũ và OTP challenge hiện tại sẽ bị thay thế. Token mới chỉ
            hiển thị một lần sau khi API xử lý thành công.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <OperationError message={errorMessage} />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Huỷ</AlertDialogCancel>
          <AlertDialogAction
            disabled={isPending}
            onClick={(event) => {
              event.preventDefault();
              void handleRenew();
            }}
          >
            {isPending ? (
              <LoaderCircle aria-hidden="true" className="animate-spin" />
            ) : (
              <KeyRound aria-hidden="true" />
            )}
            {isPending ? 'Đang tạo…' : 'Tạo token mới'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
