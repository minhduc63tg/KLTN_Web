import { describe, expect, it } from 'vitest';

import { createAppendixSchema, updateAppendixSchema } from './appendix-schema';

describe('appendix schema', () => {
  it('accepts supported document bytes when creating an appendix', () => {
    const file = new File(['%PDF-1.7'], 'appendix.pdf', {
      type: 'application/pdf',
    });

    expect(
      createAppendixSchema.safeParse({
        code: 'APP-001',
        title: 'Phụ lục phạm vi công việc',
        file,
        effectiveDate: '',
      }).success,
    ).toBe(true);
  });

  it('allows a metadata-only update', () => {
    expect(
      updateAppendixSchema.safeParse({
        code: 'APP-001',
        title: 'Phụ lục đã cập nhật',
        file: undefined,
        effectiveDate: '',
      }).success,
    ).toBe(true);
  });

  it('rejects unsupported files', () => {
    const file = new File(['plain text'], 'appendix.txt', {
      type: 'text/plain',
    });

    expect(
      createAppendixSchema.safeParse({
        code: 'APP-001',
        title: 'Phụ lục',
        file,
        effectiveDate: '',
      }).success,
    ).toBe(false);
  });
});
