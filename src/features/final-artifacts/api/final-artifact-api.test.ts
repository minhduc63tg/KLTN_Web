import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiClient } from '@/lib/api/api-client';

import {
  verifyFinalArtifact,
  verifyFinalArtifactFile,
} from './final-artifact-api';

vi.mock('@/lib/api/api-client', () => ({
  apiClient: { get: vi.fn(), post: vi.fn() },
}));

describe('final PDF verification API', () => {
  beforeEach(() => {
    vi.mocked(apiClient.get).mockReset().mockResolvedValue({ data: {} });
    vi.mocked(apiClient.post).mockReset().mockResolvedValue({ data: {} });
  });

  it('checks the stored artifact separately from a candidate file', async () => {
    await verifyFinalArtifact('artifact-id');
    expect(apiClient.get).toHaveBeenCalledWith(
      '/blockchain/verify/final-artifact/artifact-id',
      { timeout: 30_000 },
    );
    expect(apiClient.post).not.toHaveBeenCalled();
  });

  it('uploads the candidate PDF using the exact backend multipart field and endpoint', async () => {
    const file = new File(['%PDF-1.7'], 'final.pdf', {
      type: 'application/pdf',
    });
    const response = { verified: false, uploadedFileHash: 'candidate-hash' };
    vi.mocked(apiClient.post).mockResolvedValue({ data: response });
    expect(await verifyFinalArtifactFile('artifact-id', file)).toEqual(
      response,
    );
    expect(apiClient.post).toHaveBeenCalledWith(
      '/blockchain/verify/final-artifact/artifact-id/file',
      expect.any(FormData),
      { timeout: 30_000 },
    );
    const payload = vi.mocked(apiClient.post).mock.calls[0]?.[1] as FormData;
    expect((payload.get('file') as File).name).toBe('final.pdf');
    expect(await (payload.get('file') as File).text()).toBe('%PDF-1.7');
  });
});
