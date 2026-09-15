import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiClient } from '@/lib/api/api-client';

import { createContractVersion } from './contract-api';

vi.mock('@/lib/api/api-client', () => ({
  apiClient: { post: vi.fn() },
}));

describe('contract version API', () => {
  beforeEach(() => {
    vi.mocked(apiClient.post).mockReset().mockResolvedValue({ data: {} });
  });

  it('uploads the document instead of accepting a client URL or hash', async () => {
    const file = new File(['%PDF-1.7'], 'contract.pdf', {
      type: 'application/pdf',
    });

    await createContractVersion('contract-id', { file, changeNote: 'Initial' });

    const formData = vi.mocked(apiClient.post).mock.calls[0]?.[1] as FormData;
    expect(apiClient.post).toHaveBeenCalledWith(
      '/contracts/contract-id/versions',
      expect.any(FormData),
    );
    expect((formData.get('file') as File).name).toBe('contract.pdf');
    expect(formData.get('changeNote')).toBe('Initial');
    expect(formData.has('fileHash')).toBe(false);
    expect(formData.has('fileUrl')).toBe(false);
  });
});
