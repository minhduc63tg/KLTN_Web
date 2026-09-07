import { useMutation } from '@tanstack/react-query';
import { LoaderCircle, LogOut, ShieldX } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { logoutAll } from '@/features/auth/api/auth-api';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { getAuthErrorMessage } from '@/features/auth/utils/auth-error-message';

import { LogoutButton } from './logout-button';

export function SessionActions() {
  const navigate = useNavigate();
  const { endSession } = useAuth();
  const [logoutAllOpen, setLogoutAllOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const logoutAllMutation = useMutation({ mutationFn: logoutAll });

  const handleLogoutAll = async () => {
    setErrorMessage(null);
    try {
      await logoutAllMutation.mutateAsync();
      endSession();
      toast.success('Đã đăng xuất khỏi tất cả thiết bị.');
      await navigate('/login', { replace: true });
    } catch (error) {
      const message = getAuthErrorMessage(
        error,
        'Không thể thu hồi các phiên đăng nhập. Vui lòng thử lại.',
      );
      setErrorMessage(message);
      toast.error(message);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Phiên đăng nhập</CardTitle>
        <CardDescription>
          Quản lý phiên hiện tại hoặc thu hồi quyền truy cập trên mọi thiết bị.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 sm:flex-row">
        <LogoutButton />

        <AlertDialog
          onOpenChange={(nextOpen) => {
            setLogoutAllOpen(nextOpen);
            if (!nextOpen) setErrorMessage(null);
          }}
          open={logoutAllOpen}
        >
          <AlertDialogTrigger asChild>
            <Button variant="outline">
              <ShieldX aria-hidden="true" />
              Đăng xuất tất cả thiết bị
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                Đăng xuất khỏi tất cả thiết bị?
              </AlertDialogTitle>
              <AlertDialogDescription>
                Tất cả phiên của tài khoản, bao gồm phiên đang dùng, sẽ bị thu
                hồi. Bạn cần đăng nhập lại để tiếp tục.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <dl className="bg-surface-subtle/70 border-border/60 grid gap-3 rounded-xl border p-4 text-sm">
              <div className="grid grid-cols-[7rem_1fr] gap-3">
                <dt className="text-muted-foreground">Phạm vi</dt>
                <dd className="font-semibold">Tất cả thiết bị</dd>
              </div>
              <div className="grid grid-cols-[7rem_1fr] gap-3">
                <dt className="text-muted-foreground">Phiên hiện tại</dt>
                <dd>Cũng sẽ kết thúc</dd>
              </div>
              <div className="grid grid-cols-[7rem_1fr] gap-3">
                <dt className="text-muted-foreground">Tiếp theo</dt>
                <dd>Đăng nhập lại để tiếp tục sử dụng</dd>
              </div>
            </dl>
            <OperationError message={errorMessage} />
            <AlertDialogFooter>
              <AlertDialogCancel disabled={logoutAllMutation.isPending}>
                Huỷ
              </AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive hover:bg-destructive/90 text-white"
                disabled={logoutAllMutation.isPending}
                onClick={(event) => {
                  event.preventDefault();
                  void handleLogoutAll();
                }}
              >
                {logoutAllMutation.isPending ? (
                  <LoaderCircle aria-hidden="true" className="animate-spin" />
                ) : (
                  <LogOut aria-hidden="true" />
                )}
                Đăng xuất tất cả
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
}
