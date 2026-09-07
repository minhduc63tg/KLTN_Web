import { describe, expect, it } from 'vitest';

import type { Signer } from '../types/signer';
import {
  canSignAsRegistered,
  getSignerDocumentReference,
  prioritizeSigningAssignments,
} from './signing-assignment';

const baseSigner: Signer = {
  id: 'signer-id',
  contractId: 'contract-id',
  appendixId: null,
  userId: 'user-id',
  fullName: 'Nguyễn Văn A',
  email: 'signer@example.com',
  signerRole: null,
  status: 'PENDING',
  signatureImageUrl: null,
  signedAt: null,
  createdAt: '2026-09-05T08:00:00.000Z',
  updatedAt: '2026-09-05T08:00:00.000Z',
};

describe('registered signing assignment', () => {
  it('uses the contract ID when appendixId is absent', () => {
    expect(getSignerDocumentReference(baseSigner)).toEqual({
      type: 'contract',
      documentId: 'contract-id',
      label: 'Hợp đồng',
    });
  });

  it('uses the appendix ID without losing its parent contract reference', () => {
    const signer = { ...baseSigner, appendixId: 'appendix-id' };

    expect(getSignerDocumentReference(signer)).toEqual({
      type: 'appendix',
      documentId: 'appendix-id',
      label: 'Phụ lục',
    });
    expect(signer.contractId).toBe('contract-id');
  });

  it('allows only pending signer rows linked to a registered account', () => {
    expect(canSignAsRegistered(baseSigner)).toBe(true);
    expect(canSignAsRegistered({ ...baseSigner, status: 'SIGNED' })).toBe(
      false,
    );
    expect(canSignAsRegistered({ ...baseSigner, userId: null })).toBe(false);
  });

  it('puts actionable assignments first without changing group order', () => {
    const assignments = [
      { ...baseSigner, id: 'signed-1', status: 'SIGNED' as const },
      { ...baseSigner, id: 'pending-1' },
      { ...baseSigner, id: 'guest', userId: null },
      { ...baseSigner, id: 'pending-2' },
      { ...baseSigner, id: 'signed-2', status: 'SIGNED' as const },
    ];

    expect(
      prioritizeSigningAssignments(assignments).map(({ id }) => id),
    ).toEqual(['pending-1', 'pending-2', 'signed-1', 'guest', 'signed-2']);
  });
});
