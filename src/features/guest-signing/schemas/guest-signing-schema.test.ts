import { describe, expect, it } from 'vitest';

import { guestInvitationSchema, guestOtpSchema } from './guest-signing-schema';

describe('guest signing schemas', () => {
  it('accepts invitation tokens within the backend DTO length', () => {
    expect(
      guestInvitationSchema.safeParse({ invitationToken: 'a'.repeat(32) })
        .success,
    ).toBe(true);
    expect(
      guestInvitationSchema.safeParse({ invitationToken: 'a'.repeat(256) })
        .success,
    ).toBe(true);
  });

  it('rejects invitation tokens outside the backend DTO length', () => {
    expect(
      guestInvitationSchema.safeParse({ invitationToken: 'a'.repeat(31) })
        .success,
    ).toBe(false);
    expect(
      guestInvitationSchema.safeParse({ invitationToken: 'a'.repeat(257) })
        .success,
    ).toBe(false);
  });

  it.each(['000000', '123456', '999999'])('accepts a six-digit OTP', (otp) => {
    expect(guestOtpSchema.safeParse({ otp }).success).toBe(true);
  });

  it.each(['12345', '1234567', '12a456', '  '])(
    'rejects an invalid OTP: %s',
    (otp) => {
      expect(guestOtpSchema.safeParse({ otp }).success).toBe(false);
    },
  );
});
