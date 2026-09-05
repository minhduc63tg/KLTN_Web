import { describe, expect, it } from 'vitest';

import { signDocumentSchema } from './sign-document-schema';

describe('sign document schema', () => {
  it.each([
    'https://cdn.example.com/signatures/user.png',
    'http://localhost:9000/signature.jpg',
  ])('accepts an external HTTP(S) signature URL', (signatureImageUrl) => {
    expect(signDocumentSchema.safeParse({ signatureImageUrl }).success).toBe(
      true,
    );
  });

  it.each(['', 'signature.png', 'ftp://example.com/signature.png'])(
    'rejects an unsupported signature URL: %s',
    (signatureImageUrl) => {
      expect(signDocumentSchema.safeParse({ signatureImageUrl }).success).toBe(
        false,
      );
    },
  );

  it('rejects a URL longer than the backend DTO limit', () => {
    expect(
      signDocumentSchema.safeParse({
        signatureImageUrl: `https://example.com/${'a'.repeat(2030)}`,
      }).success,
    ).toBe(false);
  });
});
