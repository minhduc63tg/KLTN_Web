import { KeyRound, LoaderCircle } from 'lucide-react';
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

import type { Signer } from '../types/signer';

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

  const handleRenew = async () => {
    try {
      await onRenew();
      setOpen(false);
    } catch {
      // The manager keeps the dialog open and shows the normalized error toast.
    }
  };

  return (
    <AlertDialog onOpenChange={setOpen} open={open}>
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
