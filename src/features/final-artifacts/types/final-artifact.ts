import type {
  BlockchainVerificationMetadata,
  PdfSignatureVerification,
} from '@/features/blockchain/types/blockchain';

/** Final PDF carrying one PAdES signature per signer (certificates issued by the internal demo CA). */
export const PADES_FORMAT_VERSION = 'PADES_V1';

export interface SigningEvidence {
  id: string;
  signerId: string;
  fullName: string;
  email: string;
  signerRole: string | null;
  authorizationMethod: 'ACCOUNT_SESSION' | 'GUEST_OTP';
  consentedAt: string;
  signedAt: string;
  sourceDocumentHash: string;
  signatureImageHash: string;
  /** PADES documents only. */
  certificateSerial?: string | null;
  padesLevel?: string | null;
  timestampAt?: string | null;
}

export interface FinalArtifact {
  id: string;
  targetType: 'CONTRACT' | 'APPENDIX';
  contractId: string | null;
  appendixId: string | null;
  sourceFileHash: string;
  evidenceHash: string;
  fileUrl: string;
  fileHash: string;
  formatVersion: string;
  generatedAt: string;
  evidence: SigningEvidence[];
}

export interface FinalArtifactVerification extends BlockchainVerificationMetadata {
  verified: boolean;
  finalArtifactId: string;
  targetType: 'CONTRACT' | 'APPENDIX';
  documentId: string;
  anchorBatchId: string;
  fileHash: string;
  uploadedFileHash: string | null;
  merkleRoot: string;
  txHash: string;
  chainBatchId: string | null;
  chainTimestamp: string | null;
  executor: string | null;
  checks: {
    uploadedFileMatchesArtifact: boolean | null;
    fileHashMatchesAnchor: boolean;
    merkleProofValid: boolean;
    transactionConfirmed: boolean;
    onChainRootMatches: boolean | null;
    executorTrusted?: boolean | null;
    pdfSignaturesValid?: boolean | null;
  };
  pdfSignatures?: PdfSignatureVerification | null;
}
