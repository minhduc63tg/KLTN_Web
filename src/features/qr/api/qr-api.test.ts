import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiClient, unauthenticatedApiClient } from '@/lib/api/api-client';

import {
  issueAppendixVerification,
  issueContractVersionVerification,
  issueFinalArtifactVerification,
  publicVerificationRequestTimeoutMs,
  verifyPublicDocument,
  verifyPublicDocumentFile,
} from './qr-api';

vi.mock('@/lib/api/api-client', () => ({
  apiClient: { post: vi.fn() },
  unauthenticatedApiClient: { get: vi.fn(), post: vi.fn() },
}));

describe('QR API', () => {
  beforeEach(() => {
    vi.mocked(apiClient.post).mockReset();
    vi.mocked(unauthenticatedApiClient.get).mockReset();
    vi.mocked(unauthenticatedApiClient.post).mockReset();
    vi.mocked(apiClient.post).mockResolvedValue({ data: {} });
    vi.mocked(unauthenticatedApiClient.get).mockResolvedValue({ data: {} });
    vi.mocked(unauthenticatedApiClient.post).mockResolvedValue({ data: {} });
  });

  it('issues codes with the authenticated target-specific endpoints', async () => {
    await issueContractVersionVerification('version-id');
    expect(apiClient.post).toHaveBeenLastCalledWith(
      '/qr/contract-version/version-id',
    );

    await issueAppendixVerification('appendix-id');
    expect(apiClient.post).toHaveBeenLastCalledWith('/qr/appendix/appendix-id');

    await issueFinalArtifactVerification('final-artifact-id');
    expect(apiClient.post).toHaveBeenLastCalledWith(
      '/qr/final-artifact/final-artifact-id',
    );
  });

  it('verifies a code without using the authenticated client', async () => {
    await verifyPublicDocument('code_value');
    expect(unauthenticatedApiClient.get).toHaveBeenCalledWith(
      '/public/verification/code_value',
      { timeout: publicVerificationRequestTimeoutMs },
    );
    expect(apiClient.post).not.toHaveBeenCalled();
  });

  it('encodes the code and uploads the exact multipart field', async () => {
    const file = new File(['document'], 'signed.pdf', {
      type: 'application/pdf',
    });

    await verifyPublicDocumentFile(' code/value ', file);

    const formData = vi.mocked(unauthenticatedApiClient.post).mock
      .calls[0]?.[1];
    expect(unauthenticatedApiClient.post).toHaveBeenCalledWith(
      '/public/verification/code%2Fvalue/file',
      expect.any(FormData),
      { timeout: publicVerificationRequestTimeoutMs },
    );
    expect(((formData as FormData).get('file') as File).name).toBe(
      'signed.pdf',
    );
  });
});
