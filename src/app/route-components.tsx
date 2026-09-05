import { lazy } from 'react';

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

export const LoginPage = lazy(async () => ({
  default: (await import('@/pages/public/login-page')).LoginPage,
}));

export const RegisterPage = lazy(async () => ({
  default: (await import('@/pages/public/register-page')).RegisterPage,
}));
