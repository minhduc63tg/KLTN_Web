import { apiClient } from '@/lib/api/api-client';

import type {
  AdminUser,
  AdminUserListParams,
  PaginatedAdminUsers,
  UpdateAccountRolePayload,
} from '../types/admin-user';

export async function listAdminUsers(
  params: AdminUserListParams,
): Promise<PaginatedAdminUsers> {
  const { data } = await apiClient.get<PaginatedAdminUsers>('/users', {
    params,
  });
  return data;
}

export async function getAdminUser(id: string): Promise<AdminUser> {
  const { data } = await apiClient.get<AdminUser>(`/users/${id}`);
  return data;
}

export async function updateAdminUserRole(
  id: string,
  payload: UpdateAccountRolePayload,
): Promise<AdminUser> {
  const { data } = await apiClient.patch<AdminUser>(
    `/users/${id}/role`,
    payload,
  );
  return data;
}
