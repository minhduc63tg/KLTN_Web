import { describe, expect, it } from 'vitest';

import type { Signer } from '@/features/signers/types/signer';

import { getDashboardSigningSummary } from './dashboard-summary';

function assignment(overrides: Partial<Signer>): Signer {
  return {
    id: 'signer-id',
    contractId: 'contract-id',
    appendixId: null,
    userId: 'user-id',
    fullName: 'Nguyen Van A',
    email: 'signer@example.com',
    signerRole: null,
    status: 'PENDING',
    signatureImageUrl: null,
    signedAt: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('dashboard signing summary', () => {
  it('counts only actionable registered pending rows', () => {
    const summary = getDashboardSigningSummary([
      assignment({ id: 'pending' }),
      assignment({ id: 'guest', userId: null }),
      assignment({ id: 'signed', status: 'SIGNED' }),
    ]);

    expect(summary).toEqual({ total: 3, pending: 1, signed: 1 });
  });
});
