import { describe, expect, it } from 'vitest';

import { hashingFileSchema, maxHashingFileSize } from './hashing-file-schema';

describe('hashing file schema', () => {
  it.each([
    ['contract.pdf', 'application/pdf'],
    ['scan.png', 'image/png'],
    ['photo.jpg', 'image/jpeg'],
    ['photo.jpeg', ''],
  ])('accepts supported metadata for %s', (name, type) => {
    const file = new File(['document'], name, { type });
    expect(hashingFileSchema.safeParse({ file }).success).toBe(true);
  });

  it('rejects empty and unsupported files', () => {
    expect(
      hashingFileSchema.safeParse({
        file: new File([], 'empty.pdf', { type: 'application/pdf' }),
      }).success,
    ).toBe(false);
    expect(
      hashingFileSchema.safeParse({
        file: new File(['text'], 'notes.txt', { type: 'text/plain' }),
      }).success,
    ).toBe(false);
  });

  it('rejects a file larger than the backend limit', () => {
    const file = new File(['document'], 'large.pdf', {
      type: 'application/pdf',
    });
    Object.defineProperty(file, 'size', { value: maxHashingFileSize + 1 });

    expect(hashingFileSchema.safeParse({ file }).success).toBe(false);
  });
});
