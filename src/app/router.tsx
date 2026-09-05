import { Navigate, createBrowserRouter } from 'react-router-dom';

import { AppLayout } from '@/components/layout/app-layout';
import { AuthLayout } from '@/components/layout/auth-layout';
import { FoundationPage } from '@/pages/app/foundation-page';
import { AuthPhasePage } from '@/pages/public/auth-phase-page';
import { NotFoundPage } from '@/pages/public/not-found-page';
import { RouteErrorPage } from '@/pages/public/route-error-page';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate replace to="/app" />,
    errorElement: <RouteErrorPage />,
  },
  {
    path: '/app',
    element: <AppLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        index: true,
        element: <FoundationPage />,
      },
    ],
  },
  {
    element: <AuthLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        path: '/login',
        element: <AuthPhasePage mode="login" />,
      },
      {
        path: '/register',
        element: <AuthPhasePage mode="register" />,
      },
    ],
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);
