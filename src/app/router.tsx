import { Navigate, createBrowserRouter } from 'react-router-dom';

import {
  AppLayout,
  AppendixDetailPage,
  AuthLayout,
  ContractDetailPage,
  ContractListPage,
  ContractSignersPage,
  ContractVersionDetailPage,
  ContractVersionsPage,
  ContractAppendicesPage,
  CreateAppendixPage,
  CreateContractPage,
  CreateContractVersionPage,
  CreatePartnerPage,
  DashboardPage,
  EditContractPage,
  EditAppendixPage,
  EditPartnerPage,
  GuestSigningPage,
  LoginPage,
  PartnerDetailPage,
  PartnerListPage,
  ProfilePage,
  RegisterPage,
  SigningPage,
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
            path: 'signing',
            element: <SigningPage />,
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
          {
            path: 'contracts/:contractId/appendices',
            element: <ContractAppendicesPage />,
          },
          {
            path: 'contracts/:contractId/appendices/new',
            element: <CreateAppendixPage />,
          },
          {
            path: 'contracts/:contractId/appendices/:appendixId',
            element: <AppendixDetailPage />,
          },
          {
            path: 'contracts/:contractId/appendices/:appendixId/edit',
            element: <EditAppendixPage />,
          },
          {
            path: 'contracts/:contractId/signers',
            element: <ContractSignersPage />,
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
    path: '/guest-signing',
    element: <GuestSigningPage />,
    errorElement: <RouteErrorPage />,
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);
