import { describe, expect, it } from 'vitest';
import {
  forgotPasswordSchema,
  readPasswordResetToken,
  resetPasswordSchema,
} from './password-reset-schema';

describe('Password recovery validation', () => {
  it('trims a valid recovery email', () => {
    expect(
      forgotPasswordSchema.parse({ email: '  test@example.com  ' }).email,
    ).toBe('test@example.com');
  });
  it('rejects invalid email addresses', () => {
    expect(forgotPasswordSchema.safeParse({ email: 'not-email' }).success).toBe(
      false,
    );
  });
  it.each(['short', 'x'.repeat(129)])(
    'rejects a password outside backend limits',
    (newPassword) => {
      expect(
        resetPasswordSchema.safeParse({
          newPassword,
          confirmPassword: newPassword,
        }).success,
      ).toBe(false);
    },
  );
  it('requires matching confirmation and never trims a password', () => {
    expect(
      resetPasswordSchema.safeParse({
        newPassword: 'a-valid-new-password',
        confirmPassword: 'different-password',
      }).success,
    ).toBe(false);
    expect(
      resetPasswordSchema.parse({
        newPassword: '  valid-password  ',
        confirmPassword: '  valid-password  ',
      }).newPassword,
    ).toBe('  valid-password  ');
  });
  it('reads the exact token only from a URL fragment', () => {
    expect(readPasswordResetToken(`#token=${'T'.repeat(43)}`)).toBe(
      'T'.repeat(43),
    );
  });
  it.each([
    '',
    '#token=short',
    '#token=token%3Cscript%3E',
    '#invitation=other',
  ])('rejects missing/malformed recovery secrets', (hash) => {
    expect(readPasswordResetToken(hash)).toBeNull();
  });
});
