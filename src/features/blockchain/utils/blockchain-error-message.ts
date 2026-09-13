import { ApiError } from '@/lib/api/api-error';

export type BlockchainErrorKind =
  | 'not-ready'
  | 'not-anchored'
  | 'already-anchored'
  | 'in-progress'
  | 'unavailable'
  | 'uncertain'
  | 'invalid-file'
  | 'not-found'
  | 'conflict'
  | 'unknown';

export interface BlockchainErrorPresentation {
  kind: BlockchainErrorKind;
  message: string;
}

const errorPresentations: Record<string, BlockchainErrorPresentation> = {
  CONTRACT_NOT_FOUND: {
    kind: 'not-found',
    message: 'Không tìm thấy hợp đồng hoặc bạn không có quyền truy cập.',
  },
  APPENDIX_NOT_FOUND: {
    kind: 'not-found',
    message: 'Không tìm thấy phụ lục hoặc bạn không có quyền truy cập.',
  },
  FROZEN_CONTRACT_VERSION_NOT_FOUND: {
    kind: 'not-found',
    message:
      'Không tìm thấy phiên bản ký đã cố định hoặc bạn không có quyền truy cập.',
  },
  CONTRACT_NOT_READY_FOR_ANCHOR: {
    kind: 'not-ready',
    message: 'Hợp đồng phải được ký hoàn tất trước khi ghi nhận blockchain.',
  },
  APPENDIX_NOT_READY_FOR_ANCHOR: {
    kind: 'not-ready',
    message: 'Phụ lục phải được ký hoàn tất trước khi ghi nhận blockchain.',
  },
  CONTRACT_SIGNING_VERSION_NOT_FROZEN: {
    kind: 'not-ready',
    message: 'Hợp đồng chưa có phiên bản ký được cố định.',
  },
  CONTRACT_SIGNING_VERSION_INVALID: {
    kind: 'conflict',
    message: 'Phiên bản ký được cố định không hợp lệ với hợp đồng.',
  },
  CONTRACT_VERSION_ALREADY_ANCHORED: {
    kind: 'already-anchored',
    message:
      'Phiên bản ký này đã được ghi nhận trên blockchain. Hãy dùng chức năng xác minh thay vì gửi lại.',
  },
  APPENDIX_ALREADY_ANCHORED: {
    kind: 'already-anchored',
    message:
      'Phụ lục này đã được ghi nhận trên blockchain. Hãy dùng chức năng xác minh thay vì gửi lại.',
  },
  CONTRACT_VERSION_ANCHOR_IN_PROGRESS: {
    kind: 'in-progress',
    message: 'Phiên bản ký đang được ghi nhận. Hãy kiểm tra lại sau.',
  },
  APPENDIX_ANCHOR_IN_PROGRESS: {
    kind: 'in-progress',
    message: 'Phụ lục đang được ghi nhận. Hãy kiểm tra lại sau.',
  },
  CONTRACT_ANCHOR_STATE_CHANGED: {
    kind: 'conflict',
    message:
      'Trạng thái hợp đồng vừa thay đổi. Hãy tải lại trước khi tiếp tục.',
  },
  APPENDIX_ANCHOR_STATE_CHANGED: {
    kind: 'conflict',
    message: 'Trạng thái phụ lục vừa thay đổi. Hãy tải lại trước khi tiếp tục.',
  },
  ANCHOR_SUBMISSION_PREPARATION_FAILED: {
    kind: 'unavailable',
    message: 'Chưa thể chuẩn bị giao dịch blockchain. Vui lòng thử lại sau.',
  },
  BLOCKCHAIN_ANCHOR_FAILED: {
    kind: 'unavailable',
    message: 'Không thể gửi giao dịch blockchain. Vui lòng thử lại sau.',
  },
  ANCHOR_CONFIRMATION_PERSIST_FAILED: {
    kind: 'uncertain',
    message:
      'Giao dịch có thể đã thành công nhưng trạng thái xác nhận chưa được lưu. Không gửi lại; hãy dùng chức năng xác minh.',
  },
  CONTRACT_VERSION_ANCHOR_NOT_FOUND: {
    kind: 'not-anchored',
    message: 'Phiên bản ký chưa có anchor đã xác nhận.',
  },
  APPENDIX_ANCHOR_NOT_FOUND: {
    kind: 'not-anchored',
    message: 'Phụ lục chưa có anchor đã xác nhận.',
  },
  ANCHOR_RECORD_INCOMPLETE: {
    kind: 'conflict',
    message: 'Bản ghi anchor chưa đầy đủ và chưa thể xác minh.',
  },
  BLOCKCHAIN_VERIFICATION_UNAVAILABLE: {
    kind: 'unavailable',
    message:
      'Dịch vụ xác minh blockchain tạm thời không khả dụng. Kết quả này không có nghĩa tài liệu không hợp lệ.',
  },
  DOCUMENT_FILE_TYPE_UNSUPPORTED: {
    kind: 'invalid-file',
    message: 'Nội dung file không phải PDF, PNG hoặc JPEG hợp lệ.',
  },
};

export function getBlockchainErrorPresentation(
  error: unknown,
  fallback = 'Không thể hoàn tất thao tác blockchain. Vui lòng thử lại.',
): BlockchainErrorPresentation {
  if (!(error instanceof ApiError)) {
    return { kind: 'unknown', message: fallback };
  }

  const mapped = error.code ? errorPresentations[error.code] : undefined;
  if (mapped) return mapped;

  if (error.status === 413) {
    return { kind: 'invalid-file', message: 'File vượt quá giới hạn 20 MiB.' };
  }
  if (error.status === 415) {
    return {
      kind: 'invalid-file',
      message: 'Nội dung file không phải PDF, PNG hoặc JPEG hợp lệ.',
    };
  }
  if (error.status === 0) {
    return { kind: 'unavailable', message: error.message };
  }
  return { kind: 'unknown', message: fallback };
}

export function getBlockchainErrorMessage(
  error: unknown,
  fallback?: string,
): string {
  return getBlockchainErrorPresentation(error, fallback).message;
}

export function getAnchorErrorPresentation(
  error: unknown,
): BlockchainErrorPresentation {
  if (error instanceof ApiError && error.status === 0) {
    return {
      kind: 'uncertain',
      message:
        'Kết nối bị gián đoạn hoặc hết thời gian chờ trong khi gửi giao dịch. Yêu cầu có thể vẫn đang được xử lý; không gửi lại ngay và hãy dùng chức năng xác minh.',
    };
  }
  return getBlockchainErrorPresentation(error);
}
