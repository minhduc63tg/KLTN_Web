import { getBlockchainErrorPresentation } from '@/features/blockchain/utils/blockchain-error-message';
import { ApiError } from '@/lib/api/api-error';

export interface QrErrorPresentation {
  message: string;
  retryable: boolean;
  title: string;
}

const errorPresentations: Record<string, QrErrorPresentation> = {
  PUBLICATION_TARGET_NOT_FOUND: {
    title: 'Chưa thể phát hành mã xác minh',
    message:
      'Tài liệu hoặc PDF cuối phải thuộc tài khoản hiện tại và có ghi nhận blockchain đã xác nhận trước khi phát hành.',
    retryable: false,
  },
  PUBLIC_VERIFICATION_NOT_FOUND: {
    title: 'Liên kết xác minh không còn hiệu lực',
    message:
      'Mã xác minh không tồn tại, đã bị thay thế hoặc đường dẫn không hợp lệ. Hãy yêu cầu chủ tài liệu cung cấp QR mới.',
    retryable: false,
  },
  PUBLIC_VERIFICATION_ANCHOR_NOT_FOUND: {
    title: 'Không còn bản ghi anchor đã xác nhận',
    message:
      'Tài liệu công khai hiện không có anchor đã xác nhận để đối chiếu. Hãy liên hệ chủ tài liệu.',
    retryable: false,
  },
  BLOCKCHAIN_VERIFICATION_UNAVAILABLE: {
    title: 'Dịch vụ xác minh tạm thời không khả dụng',
    message:
      'Chưa thể đọc dữ liệu blockchain lúc này. Điều này không có nghĩa tài liệu không hợp lệ; hãy thử lại sau.',
    retryable: true,
  },
};

export function getQrErrorPresentation(error: unknown): QrErrorPresentation {
  if (error instanceof ApiError && error.code) {
    const mapped = errorPresentations[error.code];
    if (mapped) return mapped;
  }

  const blockchain = getBlockchainErrorPresentation(
    error,
    'Không thể hoàn tất xác minh công khai. Vui lòng thử lại.',
  );
  return {
    title: 'Không thể xác minh tài liệu',
    message: blockchain.message,
    retryable:
      blockchain.kind === 'unavailable' || blockchain.kind === 'unknown',
  };
}

export function getQrErrorMessage(error: unknown): string {
  return getQrErrorPresentation(error).message;
}
