import { Navigate, createBrowserRouter } from 'react-router-dom';

import {
  AppLayout,
  AuthLayout,
  ContractDetailPage,
  ContractListPage,
  ContractVersionDetailPage,
  ContractVersionsPage,
  CreateContractPage,
  CreateContractVersionPage,
  CreatePartnerPage,
  DashboardPage,
  EditContractPage,
  EditPartnerPage,
  LoginPage,
  PartnerDetailPage,
  PartnerListPage,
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
          {
            path: 'partners',
            element: <PartnerListPage />,
          },
          {
            path: 'partners/new',
            element: <CreatePartnerPage />,
          },
          {
            path: 'partners/:partnerId',
            element: <PartnerDetailPage />,
          },
          {
            path: 'partners/:partnerId/edit',
            element: <EditPartnerPage />,
          },
          {
            path: 'contracts',
            element: <ContractListPage />,
          },
          {
            path: 'contracts/new',
            element: <CreateContractPage />,
          },
          {
            path: 'contracts/:contractId',
            element: <ContractDetailPage />,
          },
          {
            path: 'contracts/:contractId/edit',
            element: <EditContractPage />,
          },
          {
            path: 'contracts/:contractId/versions',
            element: <ContractVersionsPage />,
          },
          {
            path: 'contracts/:contractId/versions/new',
            element: <CreateContractVersionPage />,
          },
          {
            path: 'contracts/:contractId/versions/:versionId',
            element: <ContractVersionDetailPage />,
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
