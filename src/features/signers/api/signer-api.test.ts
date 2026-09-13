import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiClient } from '@/lib/api/api-client';

import { startAppendixSigning, startContractSigning } from './signer-api';

vi.mock('@/lib/api/api-client', () => ({
  apiClient: {
    post: vi.fn(),
  },
}));

describe('start signing API', () => {
  beforeEach(() => {
    vi.mocked(apiClient.post).mockReset();
    vi.mocked(apiClient.post).mockResolvedValue({ data: undefined });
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
});
