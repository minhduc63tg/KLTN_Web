import { describe, expect, it } from 'vitest';

import type { SigningAssignment } from '@/features/signers/types/signer';

import { getDashboardSigningSummary } from './dashboard-summary';

function assignment(overrides: Partial<SigningAssignment>): SigningAssignment {
  return {
    id: 'signer-id',
    contractId: 'contract-id',
    appendixId: null,
    userId: 'user-id',
    fullName: 'Nguyen Van A',
    email: 'signer@example.com',
    signerRole: null,
    status: 'PENDING',
    invitationDeliveryStatus: 'NOT_REQUIRED',
    invitationDeliveryAttempts: 0,
    invitationDeliveryError: null,
    invitationExpiresAt: null,
    documentViewedAt: null,
    viewedDocumentHash: null,
    signatureImageUrl: null,
    signedAt: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    assignmentState: 'OPEN',
    canSignReason: null,
    canSign: true,
    document: {
      type: 'CONTRACT',
      id: 'contract-id',
      contractId: 'contract-id',
      contractCode: 'HD-001',
      contractTitle: 'Service contract',
      code: 'HD-001',
      title: 'Service contract',
      versionId: 'version-id',
      versionNumber: 1,
      fileHash: `0x${'a'.repeat(64)}`,
    },
    ...overrides,
  };
}

describe('dashboard signing summary', () => {
  it('counts only actionable registered pending rows', () => {
    const summary = getDashboardSigningSummary([
      assignment({ id: 'pending' }),
      assignment({ id: 'guest', userId: null, canSign: false }),
      assignment({ id: 'signed', status: 'SIGNED', canSign: false }),
    ]);

    expect(summary).toEqual({ total: 3, pending: 1, signed: 1 });
  });
});
