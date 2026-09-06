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
import { contractKeys } from '@/features/contracts/api/contract-keys';

import { deleteAppendix } from '../api/appendix-api';
import { appendixKeys } from '../api/appendix-keys';
import type { Appendix } from '../types/appendix';
import { getAppendixErrorMessage } from '../utils/appendix-error-message';

interface DeleteAppendixDialogProps {
  appendix: Appendix;
  compact?: boolean;
  onDeleted?: () => void;
}

export function DeleteAppendixDialog({
  appendix,
  compact = false,
  onDeleted,
}: DeleteAppendixDialogProps) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const deleteMutation = useMutation({
    mutationFn: () => deleteAppendix(appendix.id),
  });

  const handleDelete = async () => {
    setErrorMessage(null);
    try {
      await deleteMutation.mutateAsync();
      queryClient.removeQueries({ queryKey: appendixKeys.detail(appendix.id) });
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: appendixKeys.contractLists(appendix.contractId),
        }),
        queryClient.invalidateQueries({
          queryKey: contractKeys.detail(appendix.contractId),
        }),
        queryClient.invalidateQueries({ queryKey: contractKeys.lists() }),
      ]);
      setOpen(false);
      toast.success(`Đã xoá phụ lục “${appendix.code}”.`);
      onDeleted?.();
    } catch (error) {
      const message = getAppendixErrorMessage(
        error,
        'Không thể xoá phụ lục. Vui lòng thử lại.',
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
          aria-label={compact ? `Xoá ${appendix.code}` : undefined}
          size={compact ? 'icon' : 'sm'}
          type="button"
          variant="ghost"
        >
          <Trash2 aria-hidden="true" />
          {compact ? <span className="sr-only">Xoá phụ lục</span> : 'Xoá'}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Xoá phụ lục “{appendix.code}”?</AlertDialogTitle>
          <AlertDialogDescription>
            Phụ lục bản nháp và dữ liệu trực thuộc sẽ bị xoá vĩnh viễn. Thao tác
            này không thể hoàn tác.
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
