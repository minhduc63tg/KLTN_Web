import { describe, expect, it } from 'vitest';

import { ApiError } from '@/lib/api/api-error';

import { getAiExtractionErrorMessage } from './ai-extraction-error-message';

describe('AI extraction error message', () => {
  it('maps storage and integrity failures without exposing backend details', () => {
    expect(
      getAiExtractionErrorMessage(
        new ApiError('Internal message', {
          status: 409,
          code: 'AI_SOURCE_FILE_UNMANAGED',
        }),
      ),
    ).toContain('không có tệp do hệ thống quản lý');
    expect(
      getAiExtractionErrorMessage(
        new ApiError('Internal message', {
          status: 409,
          code: 'AI_SOURCE_FILE_HASH_MISMATCH',
        }),
      ),
    ).toContain('không còn khớp SHA-256');
  });

  it('preserves the normalized connection message for network failures', () => {
    expect(
      getAiExtractionErrorMessage(
        new ApiError('Không thể kết nối đến máy chủ.', { status: 0 }),
      ),
    ).toBe('Không thể kết nối đến máy chủ.');
  });
});
