import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { ErrorState } from '@/components/common/error-state';
import { useAuth } from '@/features/auth/hooks/use-auth';

import { SessionLoadingScreen } from '../components/session-loading-screen';

export function AdminRoute() {
  const location = useLocation();
  const { status, user, retrySession } = useAuth();

  if (status === 'loading') {
    return <SessionLoadingScreen />;
  }

  if (status === 'error') {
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

  if (status !== 'authenticated') {
    return <Navigate replace state={{ from: location }} to="/login" />;
  }

  if (user?.role !== 'ADMIN') {
    return <Navigate replace to="/app/dashboard" />;
  }

  return <Outlet />;
}
