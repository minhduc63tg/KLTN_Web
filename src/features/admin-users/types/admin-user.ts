import type { UserRole } from '@/features/auth/types/auth';

export type AccountRole = UserRole;

export interface AdminUser {
  id: string;
  email: string;
  phone: string | null;
  fullName: string;
  role: AccountRole;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUserListParams {
  page: number;
  limit: number;
  search?: string;
}

export interface PaginatedAdminUsers {
  data: AdminUser[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface UpdateAccountRolePayload {
  role: AccountRole;
}
