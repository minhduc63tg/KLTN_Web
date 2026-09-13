import { describe, expect, it } from 'vitest';

import { ApiError } from '@/lib/api/api-error';

import { getSignerErrorMessage } from './signer-error-message';

describe('signer error messages', () => {
  it.each([
    [
      'CONTRACT_VERSION_NOT_FOUND',
      'Phiên bản đã chọn không tồn tại hoặc không thuộc hợp đồng này.',
    ],
    [
      'CONTRACT_SIGNING_VERSION_NOT_FROZEN',
      'Hợp đồng chưa có phiên bản ký được cố định nên chưa thể ký.',
    ],
    [
      'CONTRACT_SIGNING_VERSION_INVALID',
      'Phiên bản ký được cố định không còn hợp lệ với hợp đồng này.',
    ],
    [
      'SIGNING_STATE_CHANGED',
      'Trạng thái ký vừa thay đổi đồng thời. Vui lòng tải lại và thử lại.',
    ],
  ])('maps %s to a safe message', (code, expected) => {
    expect(
      getSignerErrorMessage(
        new ApiError('Backend message', { status: 409, code }),
        'Fallback',
      ),
    ).toBe(expected);
  });
});
