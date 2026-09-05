import { LoaderCircle, Trash2 } from 'lucide-react';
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

interface RemoveSignerDialogProps {
  signer: Signer;
  isPending: boolean;
  onRemove: () => Promise<void>;
}

export function RemoveSignerDialog({
  signer,
  isPending,
  onRemove,
}: RemoveSignerDialogProps) {
  const [open, setOpen] = useState(false);

  const handleRemove = async () => {
    try {
      await onRemove();
      setOpen(false);
    } catch {
      // The manager keeps the dialog open and shows the normalized error toast.
    }
  };

  return (
    <AlertDialog onOpenChange={setOpen} open={open}>
      <AlertDialogTrigger asChild>
        <Button
          aria-label={`Xoá người ký ${signer.fullName}`}
          size="icon"
          type="button"
          variant="ghost"
        >
          <Trash2 aria-hidden="true" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Xoá người ký “{signer.fullName}”?</AlertDialogTitle>
          <AlertDialogDescription>
            Người ký đang chờ sẽ bị xoá khỏi tài liệu. Invitation token hiện có
            của người ký khách cũng sẽ không còn sử dụng được.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Huỷ</AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive hover:bg-destructive/90 text-white"
            disabled={isPending}
            onClick={(event) => {
              event.preventDefault();
              void handleRemove();
            }}
          >
            {isPending ? (
              <LoaderCircle aria-hidden="true" className="animate-spin" />
            ) : (
              <Trash2 aria-hidden="true" />
            )}
            {isPending ? 'Đang xoá…' : 'Xác nhận xoá'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
