import { Navigate, Outlet } from 'react-router-dom';

import { useAuth } from '@/features/auth/hooks/use-auth';

import { SessionLoadingScreen } from '../components/session-loading-screen';

export function PublicOnlyRoute() {
  const { status } = useAuth();

  if (status === 'loading') {
    return <SessionLoadingScreen />;
  }

  if (status === 'authenticated') {
    return <Navigate replace to="/app/dashboard" />;
  }

  return <Outlet />;
}
