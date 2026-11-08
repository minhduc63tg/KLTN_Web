import { beforeEach, describe, expect, it, vi } from 'vitest';

import { unauthenticatedApiClient } from '@/lib/api/api-client';

import {
  declineAsGuest,
  guestRequestTimeoutMs,
  guestSignTimeoutMs,
  loadGuestSigningDocument,
  signAsGuest,
} from './guest-signing-api';

vi.mock('@/lib/api/api-client', () => ({
  unauthenticatedApiClient: { get: vi.fn(), post: vi.fn() },
}));

describe('guest signing API', () => {
  beforeEach(() => {
    vi.mocked(unauthenticatedApiClient.post)
      .mockReset()
      .mockResolvedValue({ data: {} });
    vi.mocked(unauthenticatedApiClient.get).mockReset();
  });

  it('uploads signature bytes, scoped token and explicit consent as multipart', async () => {
    const signature = new File(['signature'], 'signature.jpg', {
      type: 'image/jpeg',
    });

    await signAsGuest('signer-id', {
      signature,
      guestSigningToken: 'guest-token',
      consent: true,
    });

    const formData = vi.mocked(unauthenticatedApiClient.post).mock
      .calls[0]?.[1] as FormData;
    expect(unauthenticatedApiClient.post).toHaveBeenCalledWith(
      '/guest-signing/signers/signer-id/sign',
      expect.any(FormData),
      { timeout: guestSignTimeoutMs },
    );
    expect(formData.get('signature')).toBe(signature);
    expect(formData.get('guestSigningToken')).toBe('guest-token');
    expect(formData.get('consent')).toBe('true');
  });

  it('loads guest document bytes with only the scoped guest token', async () => {
    const file = new Blob(['document'], { type: 'application/pdf' });
    vi.mocked(unauthenticatedApiClient.get).mockResolvedValue({ data: file });

    await expect(
      loadGuestSigningDocument('signer-id', 'guest-token'),
    ).resolves.toBe(file);
    expect(unauthenticatedApiClient.get).toHaveBeenCalledWith(
      '/guest-signing/signers/signer-id/document',
      {
        headers: { Authorization: 'Bearer guest-token' },
        responseType: 'blob',
        timeout: guestRequestTimeoutMs,
      },
    );
  });

  it('allows the last signer enough time for final PDF generation', () => {
    expect(guestSignTimeoutMs).toBeGreaterThan(15_000);
    expect(guestRequestTimeoutMs).toBeGreaterThan(15_000);
  });

  it('sends the decline reason with the scoped token and a longer timeout', async () => {
    await declineAsGuest('signer-id', 'guest-token', 'Không đồng ý điều khoản');

    expect(unauthenticatedApiClient.post).toHaveBeenCalledWith(
      '/guest-signing/signers/signer-id/decline',
      { guestSigningToken: 'guest-token', reason: 'Không đồng ý điều khoản' },
      { timeout: guestRequestTimeoutMs },
    );
  });
});
