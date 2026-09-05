import { useMutation } from '@tanstack/react-query';
import { LoaderCircle, LogOut, ShieldX } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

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
  const logoutAllMutation = useMutation({ mutationFn: logoutAll });

  const handleLogoutAll = async () => {
    try {
      await logoutAllMutation.mutateAsync();
      endSession();
      toast.success('Đã đăng xuất khỏi tất cả thiết bị.');
      await navigate('/login', { replace: true });
    } catch (error) {
      toast.error(
        getAuthErrorMessage(
          error,
          'Không thể thu hồi các phiên đăng nhập. Vui lòng thử lại.',
        ),
      );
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

        <AlertDialog>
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
            <AlertDialogFooter>
              <AlertDialogCancel disabled={logoutAllMutation.isPending}>
                Huỷ
              </AlertDialogCancel>
              <AlertDialogAction
                disabled={logoutAllMutation.isPending}
                onClick={() => void handleLogoutAll()}
              >
                {logoutAllMutation.isPending ? (
                  <LoaderCircle aria-hidden="true" className="animate-spin" />
                ) : (
                  <LogOut aria-hidden="true" />
                )}
                Xác nhận đăng xuất
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
}
