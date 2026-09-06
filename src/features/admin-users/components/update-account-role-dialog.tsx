import { useMutation, useQueryClient } from '@tanstack/react-query';
import { LoaderCircle, ShieldCheck, ShieldOff } from 'lucide-react';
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

import { updateAdminUserRole } from '../api/admin-user-api';
import { adminUserKeys } from '../api/admin-user-keys';
import type { AdminUser } from '../types/admin-user';
import { getAccountRoleLabel, getNextAccountRole } from '../utils/account-role';
import { getAdminUserErrorMessage } from '../utils/admin-user-error-message';

export function UpdateAccountRoleDialog({ user }: { user: AdminUser }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const nextRole = getNextAccountRole(user.role);
  const isPromotion = nextRole === 'ADMIN';
  const Icon = isPromotion ? ShieldCheck : ShieldOff;
  const updateMutation = useMutation({
    mutationFn: () => updateAdminUserRole(user.id, { role: nextRole }),
  });

  const handleUpdate = async () => {
    setErrorMessage(null);
    try {
      const updatedUser = await updateMutation.mutateAsync();
      queryClient.setQueryData(
        adminUserKeys.detail(updatedUser.id),
        updatedUser,
      );
      await queryClient.invalidateQueries({ queryKey: adminUserKeys.lists() });
      setOpen(false);
      toast.success(
        `Đã chuyển “${updatedUser.fullName}” thành ${getAccountRoleLabel(updatedUser.role).toLocaleLowerCase('vi')}.`,
      );
    } catch (error) {
      const message = getAdminUserErrorMessage(
        error,
        'Không thể cập nhật vai trò tài khoản. Vui lòng thử lại.',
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
        <Button type="button" variant={isPromotion ? 'default' : 'outline'}>
          <Icon aria-hidden="true" />
          {isPromotion ? 'Cấp quyền quản trị' : 'Gỡ quyền quản trị'}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {isPromotion ? 'Cấp quyền quản trị' : 'Gỡ quyền quản trị'} cho “
            {user.fullName}”?
          </AlertDialogTitle>
          <AlertDialogDescription>
            {isPromotion
              ? 'Tài khoản này sẽ có quyền xem danh sách người dùng và thay đổi vai trò của các tài khoản khác.'
              : 'Tài khoản này sẽ mất quyền truy cập các chức năng quản trị, nhưng dữ liệu tài khoản vẫn được giữ nguyên.'}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <OperationError message={errorMessage} />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={updateMutation.isPending}>
            Huỷ
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={updateMutation.isPending}
            onClick={(event) => {
              event.preventDefault();
              void handleUpdate();
            }}
          >
            {updateMutation.isPending ? (
              <LoaderCircle aria-hidden="true" className="animate-spin" />
            ) : (
              <Icon aria-hidden="true" />
            )}
            {updateMutation.isPending ? 'Đang cập nhật…' : 'Xác nhận'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
