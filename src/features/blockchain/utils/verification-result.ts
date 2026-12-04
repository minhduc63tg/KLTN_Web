import type {
  AuthenticatedVerificationResponse,
  VerificationDisplayResult,
  VerificationResult,
  VerificationTargetType,
} from '../types/blockchain';

export type VerificationCheckKey =
  | 'uploadedFileMatchesDocument'
  | 'fileHashMatchesAnchor'
  | 'merkleProofValid'
  | 'transactionConfirmed'
  | 'onChainRootMatches'
  | 'executorTrusted'
  | 'pdfSignaturesValid';

export interface VerificationCheckItem {
  key: VerificationCheckKey;
  label: string;
  description: string;
  value: boolean | null;
}

export interface VerificationPresentation {
  tone?: 'warning';
  badgeLabel: string;
  alertTitle: string;
  alertDescription: string;
}

/**
 * Lowercases a label for use mid-sentence while keeping acronyms such as
 * "PDF" or "QR" intact ("Bản ghi PDF cuối" -> "bản ghi PDF cuối").
 */
export function toInlineLabel(label: string): string {
  return label
    .split(' ')
    .map((word) =>
      word.length > 1 && word === word.toLocaleUpperCase('vi-VN')
        ? word
        : word.toLocaleLowerCase('vi-VN'),
    )
    .join(' ');
}

export function getVerificationTargetLabel(
  target: VerificationTargetType,
): string {
  return {
    CONTRACT_VERSION: 'Phiên bản hợp đồng',
    APPENDIX: 'Phụ lục',
    FINAL_ARTIFACT: 'PDF ký cuối',
  }[target];
}

export function getVerificationPresentation(
  result: VerificationDisplayResult,
): VerificationPresentation {
  const isFinalPdf = result.targetType === 'FINAL_ARTIFACT';
  const referenceLabel = isFinalPdf ? 'PDF cuối đã lưu' : 'tài liệu gốc';
  const unavailableEvidence =
    result.blockchainStatus &&
    {
      TRANSACTION_NOT_FOUND:
        'Không tìm thấy giao dịch đã lưu trên mạng blockchain đang được đối chiếu. Có thể lịch sử mạng local đã bị reset. Đây không phải kết luận hash của file sai.',
      NETWORK_MISMATCH: `Bằng chứng cũ thuộc Chain ID ${result.chainId ?? 'không rõ'}, trong khi hệ thống đang dùng Chain ID ${result.configuredChainId ?? 'khác'}. Cần ghi nhận trên mạng mới; giao dịch cũ không tự chuyển mạng.`,
      DEPLOYMENT_MISMATCH:
        'Bản ghi thuộc lần triển khai/lần chạy node khác hoặc chưa xác định được lần chạy Hardhat. Chưa có bằng chứng phù hợp với node hiện tại.',
      PENDING_CONFIRMATIONS:
        'Giao dịch chưa đủ số block xác nhận yêu cầu. Hãy kiểm tra lại sau, không gửi lại giao dịch.',
      VERIFIED: '',
      TRANSACTION_REVERTED: '',
      EVIDENCE_MISMATCH: '',
      EXECUTOR_MISMATCH: '',
    }[result.blockchainStatus];
  if (
    unavailableEvidence &&
    result.checks.uploadedFileMatchesDocument !== false
  ) {
    return {
      tone: 'warning',
      badgeLabel:
        result.blockchainStatus === 'NETWORK_MISMATCH'
          ? 'Bằng chứng thuộc mạng khác'
          : 'Chưa xác minh blockchain',
      alertTitle:
        result.checks.uploadedFileMatchesDocument === true
          ? `File khớp ${referenceLabel}, nhưng chưa xác minh được blockchain`
          : 'Chưa đủ bằng chứng blockchain để xác minh bản ghi',
      alertDescription: unavailableEvidence,
    };
  }
  if (result.uploadedFileHash !== null) {
    if (
      result.checks.uploadedFileMatchesDocument === true &&
      result.checks.pdfSignaturesValid === false
    ) {
      return {
        badgeLabel: 'Chữ ký số không đạt',
        alertTitle: `File khớp ${referenceLabel}, nhưng chữ ký số trong PDF không đạt`,
        alertDescription:
          'Hash của file khớp bản đã lưu, nhưng có chữ ký số không hợp lệ, không được tin cậy hoặc bị theo sau bởi thay đổi. Xem chi tiết từng chữ ký bên dưới (ví dụ chứng thư gốc của CA nội bộ đã được tạo lại).',
      };
    }
    if (result.verified) {
      return {
        badgeLabel: 'File đã xác minh',
        alertTitle: 'File tải lên đã được xác minh',
        alertDescription:
          result.checks.pdfSignaturesValid === true
            ? `File tải lên khớp ${referenceLabel}, mọi chữ ký số trong PDF đều hợp lệ và tất cả kiểm tra blockchain đều đạt.`
            : `File tải lên khớp ${referenceLabel} và tất cả kiểm tra blockchain đều đạt.`,
      };
    }
    if (result.checks.uploadedFileMatchesDocument === false) {
      return {
        badgeLabel: 'File không khớp',
        alertTitle: `File tải lên không khớp ${referenceLabel}`,
        alertDescription:
          result.pdfSignatures && result.pdfSignatures.signatureCount > 0
            ? 'SHA-256 của file này khác hash tài liệu đã lưu. Phần chữ ký số bên dưới cho biết chữ ký nào bị ảnh hưởng. Các mục Đạt về bản ghi gốc và giao dịch trên chain không xác nhận file bạn tải lên.'
            : 'SHA-256 của file này khác hash tài liệu đã lưu. Các mục Đạt về bản ghi gốc và giao dịch trên chain không xác nhận file bạn tải lên.',
      };
    }
    if (result.checks.uploadedFileMatchesDocument === true) {
      return {
        badgeLabel: 'Blockchain chưa đạt',
        alertTitle: isFinalPdf
          ? 'File khớp PDF cuối, nhưng xác minh blockchain chưa đạt'
          : 'File khớp bản gốc, nhưng xác minh blockchain chưa đạt',
        alertDescription:
          'SHA-256 của file tải lên khớp tài liệu đã lưu, nhưng có kiểm tra về Merkle proof, giao dịch hoặc ví ghi nhận không đạt.',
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
        alertTitle: isFinalPdf
          ? 'Bản ghi PDF cuối đã được xác minh'
          : 'Bản ghi gốc đã được xác minh',
        alertDescription:
          'Hash đã lưu và bằng chứng trên blockchain khớp nhau. Chưa có file riêng nào được tải lên để đối chiếu.',
      }
    : {
        badgeLabel: 'Bản ghi chưa xác minh',
        alertTitle: isFinalPdf
          ? 'Bản ghi PDF cuối chưa đạt xác minh'
          : 'Bản ghi gốc chưa đạt xác minh',
        alertDescription:
          'Có kiểm tra dữ liệu lưu trữ hoặc blockchain không đạt. Chưa có file riêng nào được đối chiếu.',
      };
}

export function normalizeVerificationResult(
  response: AuthenticatedVerificationResponse,
): VerificationResult {
  const commonResult = {
    verified: response.verified,
    blockchainStatus: response.blockchainStatus,
    chainId: response.chainId,
    configuredChainId: response.configuredChainId,
    contractAddress: response.contractAddress,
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
        executorTrusted: response.checks.executorTrusted,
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
      executorTrusted: response.checks.executorTrusted,
    },
  };
}

export function getVerificationCheckItems(
  result: VerificationDisplayResult,
): VerificationCheckItem[] {
  const documentLabel = toInlineLabel(
    getVerificationTargetLabel(result.targetType),
  );
  const isFinalPdf = result.targetType === 'FINAL_ARTIFACT';
  const hasUploadedFile = result.uploadedFileHash !== null;

  const signatureItems: VerificationCheckItem[] =
    hasUploadedFile && result.checks.pdfSignaturesValid !== undefined
      ? [
          {
            key: 'pdfSignaturesValid',
            label: 'Chữ ký số trong PDF hợp lệ',
            description:
              result.checks.pdfSignaturesValid === null &&
              result.pdfSignatures?.trustAnchorAvailable === false
                ? 'Máy chủ xác minh chưa nạp chứng thư gốc của CA nội bộ nên chưa xác nhận được người ký. Nội dung đã ký vẫn được kiểm tra ở phần chữ ký số bên dưới.'
                : result.checks.pdfSignaturesValid === null
                  ? 'File này không chứa chữ ký số (PDF bằng chứng kiểu cũ hoặc không phải PDF đã ký).'
                  : 'Mọi chữ ký số PAdES còn nguyên vẹn, dùng chứng thư do CA nội bộ cấp và không có thay đổi sau chữ ký cuối.',
            value: result.checks.pdfSignaturesValid,
          },
        ]
      : [];

  return [
    ...signatureItems,
    {
      key: 'uploadedFileMatchesDocument',
      label: isFinalPdf
        ? 'File tải lên khớp PDF cuối'
        : 'File tải lên khớp tài liệu gốc',
      description:
        result.checks.uploadedFileMatchesDocument === null
          ? 'Chưa tải file lên để đối chiếu.'
          : `SHA-256 của file tải lên được so sánh với ${documentLabel}.`,
      value: result.checks.uploadedFileMatchesDocument,
    },
    {
      key: 'fileHashMatchesAnchor',
      label: isFinalPdf
        ? 'Hash PDF cuối khớp anchor'
        : 'Hash tài liệu gốc khớp anchor',
      description: `SHA-256 đã lưu của ${documentLabel} khớp leaf hash trong bản ghi anchor.`,
      value: result.checks.fileHashMatchesAnchor,
    },
    {
      key: 'merkleProofValid',
      label: hasUploadedFile
        ? 'File tải lên khớp Merkle proof'
        : isFinalPdf
          ? 'Merkle proof của PDF cuối hợp lệ'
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
        result.blockchainStatus === 'TRANSACTION_NOT_FOUND'
          ? 'Không tìm thấy transaction receipt trên mạng này; chưa thể xác nhận bằng chứng blockchain.'
          : result.blockchainStatus === 'NETWORK_MISMATCH'
            ? 'Chưa đối chiếu giao dịch vì bằng chứng thuộc mạng khác với RPC đang cấu hình.'
            : 'Transaction receipt hợp lệ và chứa sự kiện anchor tương ứng.',
      value: [
        'TRANSACTION_NOT_FOUND',
        'NETWORK_MISMATCH',
        'DEPLOYMENT_MISMATCH',
        'PENDING_CONFIRMATIONS',
      ].includes(result.blockchainStatus ?? '')
        ? null
        : result.checks.transactionConfirmed,
    },
    {
      key: 'onChainRootMatches',
      label: 'Merkle root trên chain khớp',
      description:
        result.checks.onChainRootMatches === null
          ? 'Chưa đọc được bằng chứng trên chain để so sánh Merkle root; không kết luận root bị sai.'
          : 'Root trong smart contract khớp root của bản ghi anchor.',
      value: result.checks.onChainRootMatches,
    },
    // Older backends do not report the executor check; hide the row instead of showing it as pending.
    ...(result.checks.executorTrusted === undefined
      ? []
      : [
          {
            key: 'executorTrusted' as const,
            label: 'Ví ghi nhận là ví dịch vụ đã công bố',
            description:
              result.checks.executorTrusted === null
                ? 'Chưa đọc được giao dịch trên chain nên chưa đối chiếu được ví ghi nhận.'
                : result.checks.executorTrusted
                  ? 'Địa chỉ ví đã gửi giao dịch ghi nhận nằm trong danh sách ví dịch vụ được công bố.'
                  : 'Giao dịch ghi nhận được gửi từ một ví không thuộc danh sách ví dịch vụ đã công bố; không chấp nhận bằng chứng này.',
            value: result.checks.executorTrusted,
          },
        ]),
  ];
}
