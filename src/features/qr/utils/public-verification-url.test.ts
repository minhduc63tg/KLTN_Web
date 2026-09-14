import { describe, expect, it } from 'vitest';

import { createPublicVerificationUrl } from './public-verification-url';

describe('public verification URL', () => {
  it('creates a frontend URL and safely encodes the opaque code', () => {
    expect(
      createPublicVerificationUrl(' code/value ', 'https://contracts.test/'),
    ).toBe('https://contracts.test/verify/code%2Fvalue');
  });
});
