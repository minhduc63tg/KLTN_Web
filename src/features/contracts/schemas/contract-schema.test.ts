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
  it('accepts a supported document upload', () => {
    expect(
      contractVersionSchema.safeParse({
        file: new File(['%PDF-1.7'], 'contract.pdf', {
          type: 'application/pdf',
        }),
        changeNote: '',
      }).success,
    ).toBe(true);
  });

  it('rejects a missing document upload', () => {
    expect(
      contractVersionSchema.safeParse({
        changeNote: '',
      }).success,
    ).toBe(false);
  });
});
