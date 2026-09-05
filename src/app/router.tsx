import { Navigate, createBrowserRouter } from 'react-router-dom';

import {
  AppLayout,
  AuthLayout,
  DashboardPage,
  LoginPage,
  ProfilePage,
  RegisterPage,
} from '@/app/route-components';
import { ProtectedRoute } from '@/features/auth/routes/protected-route';
import { PublicOnlyRoute } from '@/features/auth/routes/public-only-route';
import { NotFoundPage } from '@/pages/public/not-found-page';
import { RouteErrorPage } from '@/pages/public/route-error-page';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate replace to="/app/dashboard" />,
    errorElement: <RouteErrorPage />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/app',
        element: <AppLayout />,
        errorElement: <RouteErrorPage />,
        children: [
          {
            index: true,
            element: <Navigate replace to="dashboard" />,
          },
          {
            path: 'dashboard',
            element: <DashboardPage />,
          },
          {
            path: 'profile',
            element: <ProfilePage />,
          },
        ],
      },
    ],
  },
  {
    element: <PublicOnlyRoute />,
    children: [
      {
        element: <AuthLayout />,
        errorElement: <RouteErrorPage />,
        children: [
          {
            path: '/login',
            element: <LoginPage />,
          },
          {
            path: '/register',
            element: <RegisterPage />,
          },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);
