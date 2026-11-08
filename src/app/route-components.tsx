import { lazy } from 'react';

export const BlockchainOperationsPage = lazy(async () => ({
  default: (await import('@/pages/app/admin/blockchain-operations-page'))
    .BlockchainOperationsPage,
}));

export const NotificationsPage = lazy(async () => ({
  default: (await import('@/pages/app/notifications-page')).NotificationsPage,
}));

export const ForgotPasswordPage = lazy(async () => ({
  default: (await import('@/pages/public/forgot-password-page'))
    .ForgotPasswordPage,
}));
export const ResetPasswordPage = lazy(async () => ({
  default: (await import('@/pages/public/reset-password-page'))
    .ResetPasswordPage,
}));

export const AppLayout = lazy(async () => ({
  default: (await import('@/components/layout/app-layout')).AppLayout,
}));

export const AuthLayout = lazy(async () => ({
  default: (await import('@/components/layout/auth-layout')).AuthLayout,
}));

export const DashboardPage = lazy(async () => ({
  default: (await import('@/pages/app/dashboard-page')).DashboardPage,
}));

export const ProfilePage = lazy(async () => ({
  default: (await import('@/pages/app/profile-page')).ProfilePage,
}));

export const PartnerListPage = lazy(async () => ({
  default: (await import('@/pages/app/partners/partner-list-page'))
    .PartnerListPage,
}));

export const CreatePartnerPage = lazy(async () => ({
  default: (await import('@/pages/app/partners/create-partner-page'))
    .CreatePartnerPage,
}));

export const PartnerDetailPage = lazy(async () => ({
  default: (await import('@/pages/app/partners/partner-detail-page'))
    .PartnerDetailPage,
}));

export const EditPartnerPage = lazy(async () => ({
  default: (await import('@/pages/app/partners/edit-partner-page'))
    .EditPartnerPage,
}));

export const ContractListPage = lazy(async () => ({
  default: (await import('@/pages/app/contracts/contract-list-page'))
    .ContractListPage,
}));

export const CreateContractPage = lazy(async () => ({
  default: (await import('@/pages/app/contracts/create-contract-page'))
    .CreateContractPage,
}));

export const ContractDetailPage = lazy(async () => ({
  default: (await import('@/pages/app/contracts/contract-detail-page'))
    .ContractDetailPage,
}));

export const EditContractPage = lazy(async () => ({
  default: (await import('@/pages/app/contracts/edit-contract-page'))
    .EditContractPage,
}));

export const ContractVersionsPage = lazy(async () => ({
  default: (await import('@/pages/app/contracts/contract-versions-page'))
    .ContractVersionsPage,
}));

export const CreateContractVersionPage = lazy(async () => ({
  default: (await import('@/pages/app/contracts/create-contract-version-page'))
    .CreateContractVersionPage,
}));

export const ContractVersionDetailPage = lazy(async () => ({
  default: (await import('@/pages/app/contracts/contract-version-detail-page'))
    .ContractVersionDetailPage,
}));

export const ContractAppendicesPage = lazy(async () => ({
  default: (await import('@/pages/app/contracts/contract-appendices-page'))
    .ContractAppendicesPage,
}));

export const CreateAppendixPage = lazy(async () => ({
  default: (await import('@/pages/app/contracts/create-appendix-page'))
    .CreateAppendixPage,
}));

export const AppendixDetailPage = lazy(async () => ({
  default: (await import('@/pages/app/contracts/appendix-detail-page'))
    .AppendixDetailPage,
}));

export const EditAppendixPage = lazy(async () => ({
  default: (await import('@/pages/app/contracts/edit-appendix-page'))
    .EditAppendixPage,
}));

export const ContractSignersPage = lazy(async () => ({
  default: (await import('@/pages/app/contracts/contract-signers-page'))
    .ContractSignersPage,
}));

export const ContractAuditPage = lazy(async () => ({
  default: (await import('@/pages/app/contracts/contract-audit-page'))
    .ContractAuditPage,
}));

export const SigningPage = lazy(async () => ({
  default: (await import('@/pages/app/signing-page')).SigningPage,
}));

export const AdminUserListPage = lazy(async () => ({
  default: (await import('@/pages/app/admin/admin-user-list-page'))
    .AdminUserListPage,
}));

export const AdminUserDetailPage = lazy(async () => ({
  default: (await import('@/pages/app/admin/admin-user-detail-page'))
    .AdminUserDetailPage,
}));

export const LoginPage = lazy(async () => ({
  default: (await import('@/pages/public/login-page')).LoginPage,
}));

export const RegisterPage = lazy(async () => ({
  default: (await import('@/pages/public/register-page')).RegisterPage,
}));

export const VerifyRegistrationPage = lazy(async () => ({
  default: (await import('@/pages/public/verify-registration-page'))
    .VerifyRegistrationPage,
}));

export const GuestSigningPage = lazy(async () => ({
  default: (await import('@/pages/public/guest-signing-page')).GuestSigningPage,
}));

export const GuestDocumentsPage = lazy(async () => ({
  default: (await import('@/pages/public/guest-documents-page'))
    .GuestDocumentsPage,
}));

export const PublicVerificationLookupPage = lazy(async () => ({
  default: (await import('@/pages/public/public-verification-lookup-page'))
    .PublicVerificationLookupPage,
}));

export const PublicVerificationPage = lazy(async () => ({
  default: (await import('@/pages/public/public-verification-page'))
    .PublicVerificationPage,
}));
