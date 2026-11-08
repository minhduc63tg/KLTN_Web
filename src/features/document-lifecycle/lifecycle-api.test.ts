import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient, unauthenticatedApiClient } from '@/lib/api/api-client';
import { declineAsRegistered } from '@/features/signers/api/signer-api';
import { declineAsGuest } from '@/features/guest-signing/api/guest-signing-api';
import { changeDocumentLifecycle } from './lifecycle-api';
vi.mock('@/lib/api/api-client', () => ({
  apiClient: { post: vi.fn() },
  unauthenticatedApiClient: { post: vi.fn() },
}));
describe('lifecycle API contracts', () => {
  beforeEach(() => {
    vi.mocked(apiClient.post).mockReset().mockResolvedValue({ data: {} });
    vi.mocked(unauthenticatedApiClient.post)
      .mockReset()
      .mockResolvedValue({ data: {} });
  });
  it('cancels a contract request with a reason, without deleting it', async () => {
    await changeDocumentLifecycle('contract', 'c', 'cancel', 'Changed plans');
    expect(apiClient.post).toHaveBeenCalledWith('/contracts/c/signing/cancel', {
      reason: 'Changed plans',
    });
  });
  it('archives and restores an appendix via its actual endpoints', async () => {
    await changeDocumentLifecycle('appendix', 'a', 'archive');
    await changeDocumentLifecycle('appendix', 'a', 'unarchive');
    expect(apiClient.post).toHaveBeenCalledWith(
      '/appendices/a/archive',
      undefined,
    );
    expect(apiClient.post).toHaveBeenCalledWith(
      '/appendices/a/unarchive',
      undefined,
    );
  });
  it('uses account authorization for a registered decline', async () => {
    await declineAsRegistered('s', 'Changed plans');
    expect(apiClient.post).toHaveBeenCalledWith('/signers/s/decline', {
      reason: 'Changed plans',
    });
    expect(unauthenticatedApiClient.post).not.toHaveBeenCalled();
  });
  it('keeps a guest decline in the isolated guest client', async () => {
    await declineAsGuest('s', 'scoped-token', 'Changed plans');
    expect(unauthenticatedApiClient.post).toHaveBeenCalledWith(
      '/guest-signing/signers/s/decline',
      { guestSigningToken: 'scoped-token', reason: 'Changed plans' },
      { timeout: expect.any(Number) },
    );
    expect(apiClient.post).not.toHaveBeenCalled();
  });
});
