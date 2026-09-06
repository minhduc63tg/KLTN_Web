import { Navigate, Outlet } from 'react-router-dom';

import { ErrorState } from '@/components/common/error-state';
import { useAuth } from '@/features/auth/hooks/use-auth';

import { SessionLoadingScreen } from '../components/session-loading-screen';
import { getPublicOnlyRouteDecision } from '../utils/route-access';

export function PublicOnlyRoute() {
  const { status, retrySession } = useAuth();
  const decision = getPublicOnlyRouteDecision(status);

  if (decision === 'loading') {
    return <SessionLoadingScreen />;
  }

  if (decision === 'error') {
    return (
      <main className="grid min-h-screen place-items-center p-6">
        <ErrorState
          className="w-full max-w-xl"
          message="Không thể kiểm tra phiên đăng nhập với máy chủ. Vui lòng kiểm tra kết nối và thử lại."
          onRetry={() => void retrySession()}
          title="Không thể khôi phục phiên"
        />
      </main>
    );
  }

  if (decision === 'dashboard') {
    return <Navigate replace to="/app/dashboard" />;
  }

  return <Outlet />;
}
