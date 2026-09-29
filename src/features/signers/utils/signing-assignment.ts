import type {
  Signer,
  SignerDocumentType,
  SigningAssignment,
  SigningDocument,
} from '../types/signer';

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

export type ActionableSigningAssignment = SigningAssignment & {
  document: SigningDocument;
};

export function canSignAsRegistered(
  signer: SigningAssignment,
): signer is ActionableSigningAssignment {
  return (
    signer.canSign &&
    signer.document !== null &&
    signer.userId !== null &&
    signer.status === 'PENDING'
  );
}

/** Keeps the API order inside each group while surfacing actionable rows first. */
export function prioritizeSigningAssignments(
  assignments: SigningAssignment[],
): SigningAssignment[] {
  const actionable: SigningAssignment[] = [];
  const remaining: SigningAssignment[] = [];

  assignments.forEach((assignment) => {
    (canSignAsRegistered(assignment) ? actionable : remaining).push(assignment);
  });

  return [...actionable, ...remaining];
}
