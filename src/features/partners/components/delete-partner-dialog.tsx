import { useMutation, useQueryClient } from '@tanstack/react-query';
import { LoaderCircle, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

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

import { deletePartner } from '../api/partner-api';
import { partnerKeys } from '../api/partner-keys';
import type { Partner } from '../types/partner';
import { getPartnerErrorMessage } from '../utils/partner-error-message';

interface DeletePartnerDialogProps {
  partner: Partner;
  compact?: boolean;
  onDeleted?: () => void;
}

export function DeletePartnerDialog({
  partner,
  compact = false,
  onDeleted,
}: DeletePartnerDialogProps) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const deleteMutation = useMutation({
    mutationFn: () => deletePartner(partner.id),
  });

  const handleDelete = async () => {
    setErrorMessage(null);
    try {
      await deleteMutation.mutateAsync();
      queryClient.removeQueries({ queryKey: partnerKeys.detail(partner.id) });
      await queryClient.invalidateQueries({ queryKey: partnerKeys.lists() });
      setOpen(false);
      toast.success(`Đã xoá đối tác “${partner.name}”.`);
      onDeleted?.();
    } catch (error) {
      const message = getPartnerErrorMessage(
        error,
        'Không thể xoá đối tác. Vui lòng thử lại.',
      );
      setErrorMessage(message);
      toast.error(message);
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
        <Button
          aria-label={compact ? `Xoá ${partner.name}` : undefined}
          size={compact ? 'icon' : 'sm'}
          type="button"
          variant="ghost"
        >
          <Trash2 aria-hidden="true" />
          {compact ? <span className="sr-only">Xoá đối tác</span> : 'Xoá'}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Xoá đối tác “{partner.name}”?</AlertDialogTitle>
          <AlertDialogDescription>
            Đối tác sẽ bị xoá khỏi tài khoản của bạn. Các hợp đồng đang liên kết
            vẫn được giữ lại nhưng trường đối tác của chúng sẽ chuyển thành
            trống. Thao tác này không thể hoàn tác.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <OperationError message={errorMessage} />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleteMutation.isPending}>
            Huỷ
          </AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive hover:bg-destructive/90 text-white"
            disabled={deleteMutation.isPending}
            onClick={(event) => {
              event.preventDefault();
              void handleDelete();
            }}
          >
            {deleteMutation.isPending ? (
              <LoaderCircle aria-hidden="true" className="animate-spin" />
            ) : (
              <Trash2 aria-hidden="true" />
            )}
            {deleteMutation.isPending ? 'Đang xoá…' : 'Xác nhận xoá'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
