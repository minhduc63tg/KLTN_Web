import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { ErrorState } from '@/components/common/error-state';
import { useAuth } from '@/features/auth/hooks/use-auth';

import { SessionLoadingScreen } from '../components/session-loading-screen';
import { getProtectedRouteDecision } from '../utils/route-access';

export function ProtectedRoute() {
  const location = useLocation();
  const { status, retrySession } = useAuth();
  const decision = getProtectedRouteDecision(status);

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

  if (decision === 'login') {
    return <Navigate replace state={{ from: location }} to="/login" />;
  }

  return <Outlet />;
}
