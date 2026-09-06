import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { ErrorState } from '@/components/common/error-state';
import { useAuth } from '@/features/auth/hooks/use-auth';

import { SessionLoadingScreen } from '../components/session-loading-screen';
import { getAdminRouteDecision } from '../utils/route-access';

export function AdminRoute() {
  const location = useLocation();
  const { status, user, retrySession } = useAuth();
  const decision = getAdminRouteDecision(status, user?.role);

  if (decision === 'loading') {
    return <SessionLoadingScreen />;
  }

  if (decision === 'error') {
    return (
      <main className="grid min-h-screen place-items-center p-6">
        <ErrorState
          className="w-full max-w-xl"
          message="Không thể xác minh quyền quản trị với máy chủ."
          onRetry={() => void retrySession()}
          title="Không thể xác minh quyền truy cập"
        />
      </main>
    );
  }

  if (decision === 'login') {
    return <Navigate replace state={{ from: location }} to="/login" />;
  }

  if (decision === 'dashboard') {
    return <Navigate replace to="/app/dashboard" />;
  }

  return <Outlet />;
}
