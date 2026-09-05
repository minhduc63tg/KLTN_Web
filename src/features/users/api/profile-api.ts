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
