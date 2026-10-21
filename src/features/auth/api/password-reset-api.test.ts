import { beforeEach, describe, expect, it, vi } from 'vitest';
import { unauthenticatedApiClient } from '@/lib/api/api-client';
import { requestPasswordReset, resetPassword } from './password-reset-api';
vi.mock('@/lib/api/api-client', () => ({
  unauthenticatedApiClient: { post: vi.fn() },
}));
describe('Password recovery public API', () => {
  beforeEach(() => vi.clearAllMocks());
  it('uses the isolated client and normalizes email without access/refresh headers', async () => {
    vi.mocked(unauthenticatedApiClient.post).mockResolvedValue({
      data: { message: 'generic', resendAvailableAt: '2026-10-21T02:00:00Z' },
    });
    await requestPasswordReset('  USER@Example.com  ');
    expect(unauthenticatedApiClient.post).toHaveBeenCalledWith(
      '/auth/forgot-password',
      { email: 'user@example.com' },
    );
  });
  it('posts the reset secret only in the request body', async () => {
    vi.mocked(unauthenticatedApiClient.post).mockResolvedValue({});
    await resetPassword({
      token: 'one-use-secret',
      newPassword: 'valid-new-password',
    });
    expect(unauthenticatedApiClient.post).toHaveBeenCalledWith(
      '/auth/reset-password',
      { token: 'one-use-secret', newPassword: 'valid-new-password' },
    );
  });
});
