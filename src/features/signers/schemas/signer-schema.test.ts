import { describe, expect, it } from 'vitest';

import { signerSchema } from './signer-schema';

describe('signer schema', () => {
  it('accepts the backend-required fields with an empty optional role', () => {
    expect(
      signerSchema.safeParse({
        fullName: 'Nguyễn Văn A',
        email: 'signer@example.com',
        signerRole: '',
      }).success,
    ).toBe(true);
  });

  it('rejects invalid names, emails, and overlong roles', () => {
    expect(
      signerSchema.safeParse({
        fullName: 'A',
        email: 'invalid',
        signerRole: 'x'.repeat(101),
      }).success,
    ).toBe(false);
  });
});
