import { describe, expect, it } from 'vitest';

import { contractSchema } from './contract-schema';
import { contractVersionSchema } from './contract-version-schema';

describe('contract schema', () => {
  it('accepts required contract fields with optional fields empty', () => {
    expect(
      contractSchema.safeParse({
        code: 'CTR-001',
        title: 'Hợp đồng dịch vụ',
        partnerId: '',
        effectiveDate: '',
        expiryDate: '',
      }).success,
    ).toBe(true);
  });

  it('rejects an expiry date before the effective date', () => {
    const result = contractSchema.safeParse({
      code: 'CTR-001',
      title: 'Hợp đồng dịch vụ',
      partnerId: '',
      effectiveDate: '2026-09-05',
      expiryDate: '2026-09-04',
    });

    expect(result.success).toBe(false);
  });
});

describe('contract version schema', () => {
  it('accepts an http URL and canonical SHA-256 hash', () => {
    expect(
      contractVersionSchema.safeParse({
        fileUrl: 'https://example.com/contract.pdf',
        fileHash: `0x${'a'.repeat(64)}`,
        changeNote: '',
      }).success,
    ).toBe(true);
  });

  it('rejects a non-canonical hash and non-http URL', () => {
    expect(
      contractVersionSchema.safeParse({
        fileUrl: 'ftp://example.com/contract.pdf',
        fileHash: 'ABC123',
        changeNote: '',
      }).success,
    ).toBe(false);
  });
});
