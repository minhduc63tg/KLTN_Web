import { describe, expect, it } from 'vitest';

import { ApiError } from '@/lib/api/api-error';

import { getGuestSigningErrorMessage } from './guest-signing-error-message';

describe('getGuestSigningErrorMessage', () => {
  it('explains when OTP email delivery is not configured', () => {
    const error = new ApiError('Delivery is not configured.', {
      status: 503,
      code: 'OTP_DELIVERY_NOT_CONFIGURED',
    });

    expect(getGuestSigningErrorMessage(error, 'fallback')).toContain(
      'chưa cấu hình',
    );
  });
});
