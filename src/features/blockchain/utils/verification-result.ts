import type {
  AuthenticatedVerificationResponse,
  VerificationDisplayResult,
  VerificationResult,
} from '../types/blockchain';

export type VerificationCheckKey =
  | 'uploadedFileMatchesDocument'
  | 'fileHashMatchesAnchor'
  | 'merkleProofValid'
  | 'transactionConfirmed'
  | 'onChainRootMatches';

export interface VerificationCheckItem {
  key: VerificationCheckKey;
  label: string;
  description: string;
  value: boolean | null;
}

export function normalizeVerificationResult(
  response: AuthenticatedVerificationResponse,
): VerificationResult {
  const commonResult = {
    verified: response.verified,
    contractId: response.contractId,
    anchorBatchId: response.anchorBatchId,
    fileHash: response.fileHash,
    uploadedFileHash: response.uploadedFileHash,
    merkleRoot: response.merkleRoot,
    txHash: response.txHash,
    chainBatchId: response.chainBatchId,
    chainTimestamp: response.chainTimestamp,
    executor: response.executor,
  };

  if ('contractVersionId' in response) {
    return {
      ...commonResult,
      targetType: 'CONTRACT_VERSION',
      documentId: response.contractVersionId,
      checks: {
        uploadedFileMatchesDocument: response.checks.uploadedFileMatchesVersion,
        fileHashMatchesAnchor: response.checks.fileHashMatchesAnchor,
        merkleProofValid: response.checks.merkleProofValid,
        transactionConfirmed: response.checks.transactionConfirmed,
        onChainRootMatches: response.checks.onChainRootMatches,
      },
    };
  }

  return {
    ...commonResult,
    targetType: 'APPENDIX',
    documentId: response.appendixId,
    checks: {
      uploadedFileMatchesDocument: response.checks.uploadedFileMatchesAppendix,
      fileHashMatchesAnchor: response.checks.fileHashMatchesAnchor,
      merkleProofValid: response.checks.merkleProofValid,
      transactionConfirmed: response.checks.transactionConfirmed,
      onChainRootMatches: response.checks.onChainRootMatches,
    },
  };
}

export function getVerificationCheckItems(
  result: VerificationDisplayResult,
): VerificationCheckItem[] {
  const documentLabel =
    result.targetType === 'CONTRACT_VERSION' ? 'phiên bản hợp đồng' : 'phụ lục';

  return [
    {
      key: 'uploadedFileMatchesDocument',
      label: 'File tải lên khớp tài liệu',
      description:
        result.checks.uploadedFileMatchesDocument === null
          ? 'Chưa tải file lên để đối chiếu.'
          : `SHA-256 của file tải lên được so sánh với ${documentLabel}.`,
      value: result.checks.uploadedFileMatchesDocument,
    },
    {
      key: 'fileHashMatchesAnchor',
      label: 'Hash lưu trữ khớp anchor',
      description: `SHA-256 đã lưu của ${documentLabel} khớp leaf hash trong bản ghi anchor.`,
      value: result.checks.fileHashMatchesAnchor,
    },
    {
      key: 'merkleProofValid',
      label: 'Merkle proof hợp lệ',
      description: 'Proof định hướng đã được xác minh với Merkle root.',
      value: result.checks.merkleProofValid,
    },
    {
      key: 'transactionConfirmed',
      label: 'Giao dịch đã xác nhận',
      description:
        'Transaction receipt hợp lệ và chứa sự kiện anchor tương ứng.',
      value: result.checks.transactionConfirmed,
    },
    {
      key: 'onChainRootMatches',
      label: 'Merkle root trên chain khớp',
      description: 'Root trong smart contract khớp root của bản ghi anchor.',
      value: result.checks.onChainRootMatches,
    },
  ];
}
