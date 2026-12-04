export const anchorTargetTypes = ['CONTRACT_VERSION', 'APPENDIX'] as const;
export type AnchorTargetType = (typeof anchorTargetTypes)[number];
export type VerificationTargetType = AnchorTargetType | 'FINAL_ARTIFACT';

export const anchoringStrategies = [
  'INDIVIDUAL',
  'FIXED_BATCH',
  'ADAPTIVE_BATCH',
] as const;
export type AnchoringStrategy = (typeof anchoringStrategies)[number];

export const anchorStatuses = [
  'PENDING',
  'SUBMITTED',
  'CONFIRMED',
  'FAILED',
] as const;
export type AnchorStatus = (typeof anchorStatuses)[number];

interface AnchorBatchBase {
  isCurrentDeployment?: boolean;
  id: string;
  merkleRoot: string;
  strategy: AnchoringStrategy;
  status: AnchorStatus;
  itemCount: number;
  finalArtifactId: string | null;
  txHash: string | null;
  gasUsed: string | null;
  blockNumber: string | null;
  networkKey: string | null;
  chainId: string | null;
  chainInstanceId?: string | null;
  contractAddress: string | null;
  deploymentId: string | null;
  executorAddress: string | null;
  walletNonce: string | null;
  onChainBatchId: string | null;
  requiredConfirmations: number;
  observedConfirmations: number;
  blockHash: string | null;
  failureCode: string | null;
  errorMessage: string | null;
  reconciliationAttempts: number;
  createdAt: string;
  broadcastAt: string | null;
  submittedAt: string | null;
  lastCheckedAt: string | null;
  nextCheckAt: string | null;
  confirmedAt: string | null;
  transactionHistory?: Array<{
    kind: string;
    txHash?: string;
    replacementTxHash?: string;
    blockHash?: string;
    at: string;
  }>;
  missingChecks?: number;
  rebroadcastAttempts?: number;
  lastBroadcastAttemptAt?: string | null;
  monitorUntil?: string | null;
  lastReorgAt?: string | null;
  reorgCount?: number;
}

export type AnchorBatchResponse = AnchorBatchBase &
  (
    | {
        targetType: 'CONTRACT_VERSION';
        contractVersionId: string;
        appendixId: null;
      }
    | {
        targetType: 'APPENDIX';
        contractVersionId: null;
        appendixId: string;
      }
  );

export type BlockchainVerificationStatus =
  | 'VERIFIED'
  | 'TRANSACTION_NOT_FOUND'
  | 'NETWORK_MISMATCH'
  | 'DEPLOYMENT_MISMATCH'
  | 'TRANSACTION_REVERTED'
  | 'PENDING_CONFIRMATIONS'
  | 'EVIDENCE_MISMATCH'
  | 'EXECUTOR_MISMATCH';

export interface BlockchainVerificationMetadata {
  blockchainStatus?: BlockchainVerificationStatus;
  chainId?: string | null;
  configuredChainId?: string | null;
  contractAddress?: string | null;
}

export interface ContractVersionVerificationChecks {
  uploadedFileMatchesVersion: boolean | null;
  fileHashMatchesAnchor: boolean;
  merkleProofValid: boolean;
  transactionConfirmed: boolean;
  onChainRootMatches: boolean | null;
  /** The on-chain executor is a published service wallet (absent on older backends). */
  executorTrusted?: boolean | null;
}

export interface ContractVersionVerificationResponse extends BlockchainVerificationMetadata {
  verified: boolean;
  contractId: string;
  contractVersionId: string;
  anchorBatchId: string;
  fileHash: string;
  uploadedFileHash: string | null;
  merkleRoot: string;
  txHash: string;
  chainBatchId: string | null;
  chainTimestamp: string | null;
  executor: string | null;
  checks: ContractVersionVerificationChecks;
}

export interface AppendixVerificationChecks {
  uploadedFileMatchesAppendix: boolean | null;
  fileHashMatchesAnchor: boolean;
  merkleProofValid: boolean;
  transactionConfirmed: boolean;
  onChainRootMatches: boolean | null;
  /** The on-chain executor is a published service wallet (absent on older backends). */
  executorTrusted?: boolean | null;
}

export interface AppendixVerificationResponse extends BlockchainVerificationMetadata {
  verified: boolean;
  contractId: string;
  appendixId: string;
  anchorBatchId: string;
  fileHash: string;
  uploadedFileHash: string | null;
  merkleRoot: string;
  txHash: string;
  chainBatchId: string | null;
  chainTimestamp: string | null;
  executor: string | null;
  checks: AppendixVerificationChecks;
}

export type AuthenticatedVerificationResponse =
  ContractVersionVerificationResponse | AppendixVerificationResponse;

export interface VerificationChecks {
  uploadedFileMatchesDocument: boolean | null;
  fileHashMatchesAnchor: boolean;
  merkleProofValid: boolean;
  transactionConfirmed: boolean;
  onChainRootMatches: boolean | null;
  /** The on-chain executor is a published service wallet (absent on older backends). */
  executorTrusted?: boolean | null;
  /**
   * Uploaded final PDF only: every PAdES signature is valid and nothing follows the last one.
   * Null when the file carries no certificate-based signature; absent for other targets.
   */
  pdfSignaturesValid?: boolean | null;
}

/** One PAdES signature found in an uploaded PDF. */
export interface PdfSignatureCheck {
  fieldName: string | null;
  signerName: string | null;
  certificateSubject: string | null;
  certificateSerial: string | null;
  claimedSigningTime: string | null;
  timestampTime: string | null;
  timestampValid: boolean | null;
  integrityValid: boolean;
  chainTrusted: boolean;
  coversWholeDocument: boolean;
  error: string | null;
}

export interface PdfSignatureVerification {
  /** False when the verifying server has no internal demo CA root configured. */
  trustAnchorAvailable?: boolean;
  parsable: boolean;
  signatureCount: number;
  allSignaturesValid: boolean;
  modifiedAfterLastSignature: boolean;
  signatures: PdfSignatureCheck[];
  error: string | null;
}

export interface VerificationDisplayResult extends BlockchainVerificationMetadata {
  verified: boolean;
  targetType: VerificationTargetType;
  fileHash: string;
  uploadedFileHash: string | null;
  merkleRoot: string;
  txHash: string;
  chainBatchId: string | null;
  chainTimestamp: string | null;
  executor: string | null;
  checks: VerificationChecks;
  pdfSignatures?: PdfSignatureVerification | null;
}

export interface VerificationResult extends VerificationDisplayResult {
  contractId: string;
  documentId: string;
  anchorBatchId: string;
}
