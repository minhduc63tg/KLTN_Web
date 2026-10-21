import { unauthenticatedApiClient } from '@/lib/api/api-client';
import { z } from 'zod';

const requestedSchema = z.object({
  message: z.string(),
  resendAvailableAt: z.string().datetime(),
});

export async function requestPasswordReset(email: string) {
  const { data } = await unauthenticatedApiClient.post<unknown>(
    '/auth/forgot-password',
    { email: email.trim().toLowerCase() },
  );
  return requestedSchema.parse(data);
}

export async function resetPassword(payload: {
  token: string;
  newPassword: string;
}): Promise<void> {
  await unauthenticatedApiClient.post('/auth/reset-password', payload);
}
