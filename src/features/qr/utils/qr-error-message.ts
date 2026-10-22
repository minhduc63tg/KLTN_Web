import { getBlockchainErrorPresentation } from '@/features/blockchain/utils/blockchain-error-message';
import { ApiError } from '@/lib/api/api-error';

export interface QrErrorPresentation {
  message: string;
  retryable: boolean;
  title: string;
}

const errorPresentations: Record<string, QrErrorPresentation> = {
  PUBLICATION_REVOKED: {
    title: 'QR đã được thu hồi',
    message:
      'Không thể dùng lại mã đã thu hồi. Tải lại trạng thái rồi chọn phát hành mã mới nếu muốn chia sẻ trở lại.',
    retryable: true,
  },
  PUBLICATION_STATE_CHANGED: {
    title: 'Trạng thái QR đã thay đổi',
    message:
      'QR đã được thay đổi ở phiên khác. Đóng hộp thoại, kiểm tra trạng thái mới rồi thực hiện lại; thao tác vừa rồi chưa được áp dụng.',
    retryable: true,
  },
  PUBLICATION_TARGET_NOT_FOUND: {
    title: 'Chưa thể phát hành mã xác minh',
    message:
      'Tài liệu hoặc PDF cuối phải thuộc tài khoản hiện tại và có ghi nhận blockchain đã xác nhận trước khi phát hành.',
    retryable: false,
  },
  PUBLIC_VERIFICATION_NOT_FOUND: {
    title: 'Liên kết xác minh không còn hiệu lực',
    message:
      'Mã xác minh không tồn tại, đã bị thay thế, đã thu hồi hoặc đường dẫn không hợp lệ. Hãy liên hệ chủ tài liệu. Điều này không có nghĩa file đã bị sửa.',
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
