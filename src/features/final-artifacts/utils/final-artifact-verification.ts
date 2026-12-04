import type { VerificationDisplayResult } from '@/features/blockchain/types/blockchain';

import type { FinalArtifactVerification } from '../types/final-artifact';

export function normalizeFinalArtifactVerification(
  response: FinalArtifactVerification,
): VerificationDisplayResult {
  return {
    verified: response.verified,
    blockchainStatus: response.blockchainStatus,
    chainId: response.chainId,
    configuredChainId: response.configuredChainId,
    contractAddress: response.contractAddress,
    targetType: 'FINAL_ARTIFACT',
    fileHash: response.fileHash,
    uploadedFileHash: response.uploadedFileHash,
    merkleRoot: response.merkleRoot,
    txHash: response.txHash,
    chainBatchId: response.chainBatchId,
    chainTimestamp: response.chainTimestamp,
    executor: response.executor,
    checks: {
      uploadedFileMatchesDocument: response.checks.uploadedFileMatchesArtifact,
      fileHashMatchesAnchor: response.checks.fileHashMatchesAnchor,
      merkleProofValid: response.checks.merkleProofValid,
      transactionConfirmed: response.checks.transactionConfirmed,
      onChainRootMatches: response.checks.onChainRootMatches,
      executorTrusted: response.checks.executorTrusted,
      // Kept undefined for responses without signature checking: the item is then hidden.
      pdfSignaturesValid: response.checks.pdfSignaturesValid,
    },
    pdfSignatures: response.pdfSignatures ?? null,
  };
}
