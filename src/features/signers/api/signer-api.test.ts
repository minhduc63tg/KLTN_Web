import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiClient } from '@/lib/api/api-client';

import {
  loadRegisteredSigningDocument,
  signAsRegistered,
  startAppendixSigning,
  startContractSigning,
} from './signer-api';

vi.mock('@/lib/api/api-client', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

describe('start signing API', () => {
  beforeEach(() => {
    vi.mocked(apiClient.post).mockReset();
    vi.mocked(apiClient.post).mockResolvedValue({ data: undefined });
    vi.mocked(apiClient.get).mockReset();
  });

  it('sends the explicitly selected version when starting contract signing', async () => {
    await startContractSigning('contract-id', 'version-id');

    expect(apiClient.post).toHaveBeenCalledWith(
      '/contracts/contract-id/signing/start',
      { versionId: 'version-id' },
    );
  });

  it('keeps appendix signing without a version payload', async () => {
    await startAppendixSigning('appendix-id');

    expect(apiClient.post).toHaveBeenCalledWith(
      '/appendices/appendix-id/signing/start',
    );
  });

  it('uploads registered signature bytes with explicit consent', async () => {
    const signature = new File(['signature'], 'signature.png', {
      type: 'image/png',
    });

    await signAsRegistered('signer-id', { signature, consent: true });

    const formData = vi.mocked(apiClient.post).mock.calls[0]?.[1] as FormData;
    expect(apiClient.post).toHaveBeenCalledWith(
      '/signers/signer-id/sign',
      expect.any(FormData),
    );
    expect(formData.get('signature')).toBe(signature);
    expect(formData.get('consent')).toBe('true');
    expect(formData.has('signatureImageUrl')).toBe(false);
  });

  it('loads the assigned document as authenticated binary data', async () => {
    const file = new Blob(['document'], { type: 'application/pdf' });
    vi.mocked(apiClient.get).mockResolvedValue({ data: file });

    await expect(loadRegisteredSigningDocument('signer-id')).resolves.toBe(
      file,
    );
    expect(apiClient.get).toHaveBeenCalledWith('/signers/signer-id/document', {
      responseType: 'blob',
    });
  });
});
