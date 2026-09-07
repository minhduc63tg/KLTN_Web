import type { Signer, SignerDocumentType } from '../types/signer';

export interface SignerDocumentReference {
  type: SignerDocumentType;
  documentId: string;
  label: 'Hợp đồng' | 'Phụ lục';
}

export function getSignerDocumentReference(
  signer: Signer,
): SignerDocumentReference {
  return signer.appendixId
    ? {
        type: 'appendix',
        documentId: signer.appendixId,
        label: 'Phụ lục',
      }
    : {
        type: 'contract',
        documentId: signer.contractId,
        label: 'Hợp đồng',
      };
}

export function canSignAsRegistered(signer: Signer): boolean {
  return signer.userId !== null && signer.status === 'PENDING';
}

/** Keeps the API order inside each group while surfacing actionable rows first. */
export function prioritizeSigningAssignments(assignments: Signer[]): Signer[] {
  const actionable: Signer[] = [];
  const remaining: Signer[] = [];

  assignments.forEach((assignment) => {
    (canSignAsRegistered(assignment) ? actionable : remaining).push(assignment);
  });

  return [...actionable, ...remaining];
}
