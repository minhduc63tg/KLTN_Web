import { describe, expect, it } from 'vitest';

import { appendixSchema } from './appendix-schema';

describe('appendix schema', () => {
  it('accepts fields that match the backend constraints', () => {
    expect(
      appendixSchema.safeParse({
        code: 'APP-001',
        title: 'Phụ lục phạm vi công việc',
        fileUrl: 'https://example.com/appendix.pdf',
        fileHash: `0x${'a'.repeat(64)}`,
        effectiveDate: '',
      }).success,
    ).toBe(true);
  });

  it('rejects invalid document metadata', () => {
    expect(
      appendixSchema.safeParse({
        code: '',
        title: 'A',
        fileUrl: 'ftp://example.com/appendix.pdf',
        fileHash: 'ABC123',
        effectiveDate: '',
      }).success,
    ).toBe(false);
  });
});
