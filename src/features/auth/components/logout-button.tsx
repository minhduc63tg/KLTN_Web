import { useMutation } from '@tanstack/react-query';
import { LoaderCircle, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { logout } from '@/features/auth/api/auth-api';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { getAuthErrorMessage } from '@/features/auth/utils/auth-error-message';

interface LogoutButtonProps {
  compact?: boolean;
}

export function LogoutButton({ compact = false }: LogoutButtonProps) {
  const navigate = useNavigate();
  const { endSession } = useAuth();
  const logoutMutation = useMutation({ mutationFn: logout });

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
      endSession();
      toast.success('Đã đăng xuất.');
      await navigate('/login', { replace: true });
    } catch (error) {
      toast.error(
        getAuthErrorMessage(error, 'Không thể đăng xuất. Vui lòng thử lại.'),
      );
    }
  };

  return (
    <Button
      aria-label={compact ? 'Đăng xuất' : undefined}
      disabled={logoutMutation.isPending}
      onClick={() => void handleLogout()}
      size={compact ? 'icon' : 'default'}
      type="button"
      variant="ghost"
    >
      {logoutMutation.isPending ? (
        <LoaderCircle aria-hidden="true" className="animate-spin" />
      ) : (
        <LogOut aria-hidden="true" />
      )}
      {compact ? <span className="sr-only">Đăng xuất</span> : 'Đăng xuất'}
    </Button>
  );
}
