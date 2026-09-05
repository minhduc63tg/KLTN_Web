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
