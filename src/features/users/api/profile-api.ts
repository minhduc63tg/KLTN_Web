import type { CurrentUser } from '@/features/auth/types/auth';
import { apiClient } from '@/lib/api/api-client';

import type { UpdateProfilePayload } from '../types/profile';

export async function getCurrentUser(): Promise<CurrentUser> {
  const { data } = await apiClient.get<CurrentUser>('/users/me');
  return data;
}

export async function updateCurrentUser(
  payload: UpdateProfilePayload,
): Promise<CurrentUser> {
  const { data } = await apiClient.patch<CurrentUser>('/users/me', payload);
  return data;
}

export async function uploadAvatar(file: File): Promise<CurrentUser> {
  const formData = new FormData();
  formData.append('avatar', file);
  const { data } = await apiClient.patch<CurrentUser>(
    '/users/me/avatar',
    formData,
    { timeout: 60_000 },
  );
  return data;
}

export async function removeAvatar(): Promise<CurrentUser> {
  const { data } = await apiClient.delete<CurrentUser>('/users/me/avatar');
  return data;
}
