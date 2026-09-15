import { describe, expect, it } from 'vitest';

import { signDocumentSchema } from './sign-document-schema';

describe('sign document schema', () => {
  it.each([
    ['signature.png', 'image/png'],
    ['signature.jpg', 'image/jpeg'],
  ])('accepts a %s signature with explicit consent', (name, type) => {
    const signature = new File(['signature'], name, { type });
    expect(
      signDocumentSchema.safeParse({ signature, consent: true }).success,
    ).toBe(true);
  });

  it('rejects signing without explicit consent', () => {
    const signature = new File(['signature'], 'signature.png', {
      type: 'image/png',
    });
    expect(
      signDocumentSchema.safeParse({ signature, consent: false }).success,
    ).toBe(false);
  });

  it('rejects an unsupported signature image', () => {
    const signature = new File(['signature'], 'signature.webp', {
      type: 'image/webp',
    });
    expect(
      signDocumentSchema.safeParse({ signature, consent: true }).success,
    ).toBe(false);
  });
});
