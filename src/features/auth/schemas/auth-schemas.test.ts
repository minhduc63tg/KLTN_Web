import { describe, expect, it } from 'vitest';

import {
  changePasswordSchema,
  loginSchema,
  registerSchema,
} from './auth-schemas';

describe('authentication schemas', () => {
  it('accepts the backend login payload shape', () => {
    expect(
      loginSchema.safeParse({
        email: 'user@example.com',
        password: 'not-normalized-by-the-client',
      }).success,
    ).toBe(true);
  });

  it('enforces the backend registration constraints', () => {
    expect(
      registerSchema.safeParse({
        fullName: 'Nguyễn Văn A',
        email: 'user@example.com',
        phone: '+84901234567',
        password: 'a-secure-password',
        confirmPassword: 'a-secure-password',
      }).success,
    ).toBe(true);

    expect(
      registerSchema.safeParse({
        fullName: 'A',
        email: 'not-an-email',
        phone: '123',
        password: 'short',
        confirmPassword: 'different',
      }).success,
    ).toBe(false);
  });

  it('requires matching new passwords', () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: 'current-password',
      newPassword: 'new-password-123',
      confirmNewPassword: 'different-password',
    });

    expect(result.success).toBe(false);
  });
});
