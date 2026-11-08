import { Navigate, createBrowserRouter } from 'react-router-dom';

import {
  AdminUserDetailPage,
  AdminUserListPage,
  BlockchainOperationsPage,
  AppLayout,
  AppendixDetailPage,
  AuthLayout,
  ContractDetailPage,
  ContractListPage,
  ContractSignersPage,
  ContractVersionDetailPage,
  ContractVersionsPage,
  ContractAppendicesPage,
  ContractAuditPage,
  CreateAppendixPage,
  CreateContractPage,
  CreateContractVersionPage,
  CreatePartnerPage,
  DashboardPage,
  NotificationsPage,
  EditContractPage,
  EditAppendixPage,
  EditPartnerPage,
  GuestSigningPage,
  GuestDocumentsPage,
  ForgotPasswordPage,
  ResetPasswordPage,
  LoginPage,
  PartnerDetailPage,
  PartnerListPage,
  ProfilePage,
  PublicVerificationLookupPage,
  PublicVerificationPage,
  RegisterPage,
  SigningPage,
  VerifyRegistrationPage,
} from '@/app/route-components';
import { AdminRoute } from '@/features/auth/routes/admin-route';
import { ProtectedRoute } from '@/features/auth/routes/protected-route';
import { PublicOnlyRoute } from '@/features/auth/routes/public-only-route';
import { NotFoundPage } from '@/pages/public/not-found-page';
import { RouteErrorPage } from '@/pages/public/route-error-page';

export const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      { path: '/forgot-password', element: <ForgotPasswordPage /> },
      { path: '/reset-password', element: <ResetPasswordPage /> },
    ],
  },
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
          { path: 'notifications', element: <NotificationsPage /> },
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
          {
            path: 'contracts/:contractId/audit',
            element: <ContractAuditPage />,
          },
          {
            element: <AdminRoute />,
            children: [
              {
                path: 'admin/users',
                element: <AdminUserListPage />,
              },
              {
                path: 'admin/blockchain',
                element: <BlockchainOperationsPage />,
              },
              {
                path: 'admin/users/:userId',
                element: <AdminUserDetailPage />,
              },
            ],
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
          {
            path: '/register/verify',
            element: <VerifyRegistrationPage />,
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
    path: '/guest-documents',
    element: <GuestDocumentsPage />,
    errorElement: <RouteErrorPage />,
  },
  {
    path: '/verify',
    element: <PublicVerificationLookupPage />,
    errorElement: <RouteErrorPage />,
  },
  {
    path: '/verify/:code',
    element: <PublicVerificationPage />,
    errorElement: <RouteErrorPage />,
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);
