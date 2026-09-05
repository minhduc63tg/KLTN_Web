import { describe, expect, it } from 'vitest';

import { toCreateSignerPayload } from './signer-mappers';

describe('signer payload mapper', () => {
  it('normalizes email and omits an empty signer role', () => {
    expect(
      toCreateSignerPayload({
        fullName: ' Nguyễn Văn A ',
        email: ' SIGNER@EXAMPLE.COM ',
        signerRole: ' ',
      }),
    ).toEqual({
      fullName: 'Nguyễn Văn A',
      email: 'signer@example.com',
    });
  });
});
