import { describe, expect, it } from 'vitest';

import { ApiError } from '@/lib/api/api-error';

import { getAuthErrorMessage } from './auth-error-message';

describe('getAuthErrorMessage', () => {
  it('explains that an unverified account must complete OTP verification', () => {
    const error = new ApiError('Email verification is required.', {
      status: 401,
      code: 'EMAIL_NOT_VERIFIED',
    });

    expect(getAuthErrorMessage(error, 'fallback')).toContain(
      'chưa được xác minh',
    );
  });

  it('maps the registration resend cooldown error', () => {
    const error = new ApiError('Please wait.', {
      status: 429,
      code: 'REGISTRATION_OTP_RESEND_TOO_SOON',
    });

    expect(getAuthErrorMessage(error, 'fallback')).toContain('Vui lòng đợi');
  });
});
