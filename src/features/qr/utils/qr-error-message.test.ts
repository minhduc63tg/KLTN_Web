import { describe, expect, it } from 'vitest';

import { ApiError } from '@/lib/api/api-error';

import { getQrErrorPresentation } from './qr-error-message';

describe('QR error presentation', () => {
  it('does not reveal whether a public code was malformed or rotated', () => {
    const result = getQrErrorPresentation(
      new ApiError('not found', {
        status: 404,
        code: 'PUBLIC_VERIFICATION_NOT_FOUND',
      }),
    );

    expect(result.retryable).toBe(false);
    expect(result.message).toContain('không tồn tại, đã bị thay thế');
  });

  it('does not interpret RPC downtime as an invalid document', () => {
    const result = getQrErrorPresentation(
      new ApiError('unavailable', {
        status: 503,
        code: 'BLOCKCHAIN_VERIFICATION_UNAVAILABLE',
      }),
    );

    expect(result.retryable).toBe(true);
    expect(result.message).toContain('không có nghĩa tài liệu không hợp lệ');
  });
});
