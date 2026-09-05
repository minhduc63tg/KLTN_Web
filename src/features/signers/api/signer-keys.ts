import type { SignerDocumentType } from '../types/signer';

export const signerKeys = {
  all: ['signers'] as const,
  mine: () => [...signerKeys.all, 'mine'] as const,
  documentLists: () => [...signerKeys.all, 'document-list'] as const,
  document: (type: SignerDocumentType, documentId: string) =>
    [...signerKeys.documentLists(), type, documentId] as const,
};
