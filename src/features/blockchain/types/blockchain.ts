export const anchorTargetTypes = ['CONTRACT_VERSION', 'APPENDIX'] as const;
export type AnchorTargetType = (typeof anchorTargetTypes)[number];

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

export interface ContractVersionVerificationChecks {
  uploadedFileMatchesVersion: boolean | null;
  fileHashMatchesAnchor: boolean;
  merkleProofValid: boolean;
  transactionConfirmed: boolean;
  onChainRootMatches: boolean;
}

export interface ContractVersionVerificationResponse {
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
  onChainRootMatches: boolean;
}

export interface AppendixVerificationResponse {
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
  onChainRootMatches: boolean;
}

export interface VerificationDisplayResult {
  verified: boolean;
  targetType: AnchorTargetType;
  fileHash: string;
  uploadedFileHash: string | null;
  merkleRoot: string;
  txHash: string;
  chainBatchId: string | null;
  chainTimestamp: string | null;
  executor: string | null;
  checks: VerificationChecks;
}

export interface VerificationResult extends VerificationDisplayResult {
  contractId: string;
  documentId: string;
  anchorBatchId: string;
}
