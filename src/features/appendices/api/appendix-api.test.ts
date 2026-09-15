import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiClient } from '@/lib/api/api-client';

import { createAppendix, updateAppendix } from './appendix-api';

vi.mock('@/lib/api/api-client', () => ({
  apiClient: { post: vi.fn(), patch: vi.fn() },
}));

describe('appendix API', () => {
  beforeEach(() => {
    vi.mocked(apiClient.post).mockReset().mockResolvedValue({ data: {} });
    vi.mocked(apiClient.patch).mockReset().mockResolvedValue({ data: {} });
  });

  it('creates an appendix with server-hashed multipart bytes', async () => {
    const file = new File(['%PDF-1.7'], 'appendix.pdf', {
      type: 'application/pdf',
    });

    await createAppendix('contract-id', {
      code: 'APP-001',
      title: 'Appendix',
      effectiveDate: '2026-09-14',
      file,
    });

    const formData = vi.mocked(apiClient.post).mock.calls[0]?.[1] as FormData;
    expect(apiClient.post).toHaveBeenCalledWith(
      '/contracts/contract-id/appendices',
      expect.any(FormData),
    );
    expect((formData.get('file') as File).name).toBe('appendix.pdf');
    expect(formData.get('code')).toBe('APP-001');
    expect(formData.get('effectiveDate')).toBe('2026-09-14');
    expect(formData.has('fileHash')).toBe(false);
    expect(formData.has('fileUrl')).toBe(false);
  });

  it('allows metadata-only update and serializes a cleared date', async () => {
    await updateAppendix('appendix-id', {
      title: 'Updated',
      effectiveDate: null,
    });

    const formData = vi.mocked(apiClient.patch).mock.calls[0]?.[1] as FormData;
    expect(formData.get('title')).toBe('Updated');
    expect(formData.get('effectiveDate')).toBe('');
    expect(formData.has('file')).toBe(false);
  });
});
