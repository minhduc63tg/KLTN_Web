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

export interface VerificationPresentation {
  badgeLabel: string;
  alertTitle: string;
  alertDescription: string;
}

export function getVerificationPresentation(
  result: VerificationDisplayResult,
): VerificationPresentation {
  if (result.uploadedFileHash !== null) {
    if (result.verified) {
      return {
        badgeLabel: 'File đã xác minh',
        alertTitle: 'File tải lên đã được xác minh',
        alertDescription:
          'File tải lên khớp tài liệu gốc và tất cả kiểm tra blockchain đều đạt.',
      };
    }
    if (result.checks.uploadedFileMatchesDocument === false) {
      return {
        badgeLabel: 'File không khớp',
        alertTitle: 'File tải lên không khớp tài liệu gốc',
        alertDescription:
          'SHA-256 của file này khác hash tài liệu đã lưu. Các mục Đạt về bản ghi gốc và giao dịch trên chain không xác nhận file bạn tải lên.',
      };
    }
    if (result.checks.uploadedFileMatchesDocument === true) {
      return {
        badgeLabel: 'Blockchain chưa đạt',
        alertTitle: 'File khớp bản gốc, nhưng xác minh blockchain chưa đạt',
        alertDescription:
          'SHA-256 của file tải lên khớp tài liệu đã lưu, nhưng có kiểm tra về Merkle proof hoặc giao dịch không đạt.',
      };
    }
    return {
      badgeLabel: 'File chưa xác minh',
      alertTitle: 'File tải lên chưa đạt xác minh',
      alertDescription:
        'Có kiểm tra về Merkle proof hoặc blockchain không đạt. Xem từng nhóm kết quả bên dưới.',
    };
  }

  return result.verified
    ? {
        badgeLabel: 'Bản ghi đã xác minh',
        alertTitle: 'Bản ghi gốc đã được xác minh',
        alertDescription:
          'Hash đã lưu và bằng chứng trên blockchain khớp nhau. Chưa có file riêng nào được tải lên để đối chiếu.',
      }
    : {
        badgeLabel: 'Bản ghi chưa xác minh',
        alertTitle: 'Bản ghi gốc chưa đạt xác minh',
        alertDescription:
          'Có kiểm tra dữ liệu lưu trữ hoặc blockchain không đạt. Chưa có file riêng nào được đối chiếu.',
      };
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
  const hasUploadedFile = result.uploadedFileHash !== null;

  return [
    {
      key: 'uploadedFileMatchesDocument',
      label: 'File tải lên khớp tài liệu gốc',
      description:
        result.checks.uploadedFileMatchesDocument === null
          ? 'Chưa tải file lên để đối chiếu.'
          : `SHA-256 của file tải lên được so sánh với ${documentLabel}.`,
      value: result.checks.uploadedFileMatchesDocument,
    },
    {
      key: 'fileHashMatchesAnchor',
      label: 'Hash tài liệu gốc khớp anchor',
      description: `SHA-256 đã lưu của ${documentLabel} khớp leaf hash trong bản ghi anchor.`,
      value: result.checks.fileHashMatchesAnchor,
    },
    {
      key: 'merkleProofValid',
      label: hasUploadedFile
        ? 'File tải lên khớp Merkle proof'
        : 'Merkle proof của bản ghi gốc hợp lệ',
      description: hasUploadedFile
        ? 'SHA-256 của file tải lên được kiểm tra bằng proof đã lưu với Merkle root.'
        : 'SHA-256 đã lưu được kiểm tra bằng Merkle proof với Merkle root.',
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
