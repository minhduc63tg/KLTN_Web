import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiClient } from '@/lib/api/api-client';

import {
  anchorAppendix,
  anchorContract,
  anchorRequestTimeoutMs,
  getAnchorBatch,
  verificationRequestTimeoutMs,
  verifyAppendix,
  verifyAppendixFile,
  verifyContractVersion,
  verifyContractVersionFile,
} from './blockchain-api';

vi.mock('@/lib/api/api-client', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

describe('blockchain API', () => {
  beforeEach(() => {
    vi.mocked(apiClient.get).mockReset();
    vi.mocked(apiClient.post).mockReset();
    vi.mocked(apiClient.get).mockResolvedValue({ data: {} });
    vi.mocked(apiClient.post).mockResolvedValue({ data: {} });
  });

  it('anchors a contract and appendix using persisted document identifiers', async () => {
    await anchorContract('contract-id');
    expect(apiClient.post).toHaveBeenLastCalledWith(
      '/blockchain/anchor',
      { contractId: 'contract-id' },
      { timeout: anchorRequestTimeoutMs },
    );

    await anchorAppendix('appendix-id');
    expect(apiClient.post).toHaveBeenLastCalledWith(
      '/blockchain/anchor/appendix',
      { appendixId: 'appendix-id' },
      { timeout: anchorRequestTimeoutMs },
    );
  });

  it('loads asynchronous reconciliation status by anchor batch ID', async () => {
    await getAnchorBatch('batch-id');

    expect(apiClient.get).toHaveBeenLastCalledWith(
      '/blockchain/anchors/batch-id',
      { timeout: verificationRequestTimeoutMs },
    );
  });

  it('uses the authenticated stored-hash verification endpoints', async () => {
    await verifyContractVersion('version-id');
    expect(apiClient.get).toHaveBeenLastCalledWith(
      '/blockchain/verify/contract-version/version-id',
      { timeout: verificationRequestTimeoutMs },
    );

    await verifyAppendix('appendix-id');
    expect(apiClient.get).toHaveBeenLastCalledWith(
      '/blockchain/verify/appendix/appendix-id',
      { timeout: verificationRequestTimeoutMs },
    );
  });

  it('uploads the document with the exact multipart field name', async () => {
    const file = new File(['document'], 'contract.pdf', {
      type: 'application/pdf',
    });

    await verifyContractVersionFile('version-id', file);
    let formData = vi.mocked(apiClient.post).mock.calls.at(-1)?.[1] as FormData;
    expect(apiClient.post).toHaveBeenLastCalledWith(
      '/blockchain/verify/contract-version/version-id/file',
      expect.any(FormData),
      { timeout: verificationRequestTimeoutMs },
    );
    expect((formData.get('file') as File).name).toBe('contract.pdf');

    await verifyAppendixFile('appendix-id', file);
    formData = vi.mocked(apiClient.post).mock.calls.at(-1)?.[1] as FormData;
    expect(apiClient.post).toHaveBeenLastCalledWith(
      '/blockchain/verify/appendix/appendix-id/file',
      expect.any(FormData),
      { timeout: verificationRequestTimeoutMs },
    );
    expect((formData.get('file') as File).name).toBe('contract.pdf');
  });
});
