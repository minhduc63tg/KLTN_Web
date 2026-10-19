import { describe, expect, it } from 'vitest';

import {
  documentFileSchema,
  finalPdfFileSchema,
  maxFinalPdfFileSize,
} from './document-file';

function pdfWithSize(size: number): File {
  const file = new File(['%PDF-1.7'], 'final.pdf', { type: 'application/pdf' });
  Object.defineProperty(file, 'size', { value: size });
  return file;
}

describe('final PDF upload validation', () => {
  it('accepts a final PDF up to 50 MiB while preserving the source-document 20 MiB limit', () => {
    const file = pdfWithSize(maxFinalPdfFileSize);
    expect(finalPdfFileSchema.safeParse({ file }).success).toBe(true);
    expect(documentFileSchema.safeParse({ file }).success).toBe(false);
  });

  it('rejects an oversized or empty final PDF', () => {
    expect(
      finalPdfFileSchema.safeParse({
        file: pdfWithSize(maxFinalPdfFileSize + 1),
      }).success,
    ).toBe(false);
    expect(finalPdfFileSchema.safeParse({ file: pdfWithSize(0) }).success).toBe(
      false,
    );
  });

  it('rejects signature images but accepts PDFs without browser-provided MIME metadata', () => {
    expect(
      finalPdfFileSchema.safeParse({
        file: new File(['image'], 'signature.png', { type: 'image/png' }),
      }).success,
    ).toBe(false);
    expect(
      finalPdfFileSchema.safeParse({
        file: new File(['%PDF-1.7'], 'signed.PDF'),
      }).success,
    ).toBe(true);
  });
});
