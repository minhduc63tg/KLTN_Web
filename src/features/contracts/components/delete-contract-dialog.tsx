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

import { deleteContract } from '../api/contract-api';
import { contractKeys, contractVersionKeys } from '../api/contract-keys';
import type { Contract } from '../types/contract';
import { getContractErrorMessage } from '../utils/contract-error-message';

interface DeleteContractDialogProps {
  contract: Contract;
  compact?: boolean;
  onDeleted?: () => void;
}

export function DeleteContractDialog({
  contract,
  compact = false,
  onDeleted,
}: DeleteContractDialogProps) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const deleteMutation = useMutation({
    mutationFn: () => deleteContract(contract.id),
  });

  const handleDelete = async () => {
    setErrorMessage(null);
    try {
      await deleteMutation.mutateAsync();
      queryClient.removeQueries({ queryKey: contractKeys.detail(contract.id) });
      queryClient.removeQueries({
        queryKey: contractVersionKeys.list(contract.id),
      });
      await queryClient.invalidateQueries({ queryKey: contractKeys.lists() });
      setOpen(false);
      toast.success(`Đã xoá hợp đồng “${contract.code}”.`);
      onDeleted?.();
    } catch (error) {
      const message = getContractErrorMessage(
        error,
        'Không thể xoá hợp đồng. Vui lòng thử lại.',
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
          aria-label={compact ? `Xoá ${contract.code}` : undefined}
          size={compact ? 'icon' : 'sm'}
          type="button"
          variant="ghost"
        >
          <Trash2 aria-hidden="true" />
          {compact ? <span className="sr-only">Xoá hợp đồng</span> : 'Xoá'}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Xoá hợp đồng “{contract.code}”?</AlertDialogTitle>
          <AlertDialogDescription>
            Hợp đồng bản nháp và dữ liệu trực thuộc sẽ bị xoá vĩnh viễn. Thao
            tác này không thể hoàn tác.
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
