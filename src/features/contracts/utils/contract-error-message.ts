import { ApiError } from '@/lib/api/api-error';

const errorMessages: Record<string, string> = {
  DOCUMENT_ARCHIVED:
    'Hồ sơ đang lưu trữ. Chủ sở hữu cần khôi phục trước khi thay đổi.',
  DOCUMENT_EXPIRED:
    'Đã qua ngày hết hạn của hợp đồng; không thể mở hoặc tiếp tục yêu cầu ký.',
  CONTRACT_NOT_FOUND:
    'Không tìm thấy hợp đồng hoặc bạn không có quyền truy cập.',
  CONTRACT_CODE_ALREADY_EXISTS: 'Mã hợp đồng này đã được sử dụng.',
  CONTRACT_NOT_EDITABLE:
    'Chỉ hợp đồng ở trạng thái bản nháp mới có thể thay đổi.',
  CONTRACT_DATE_RANGE_INVALID: 'Ngày hết hạn phải từ ngày hiệu lực trở đi.',
  NO_CONTRACT_CHANGES: 'Không có thông tin hợp đồng nào thay đổi.',
  CONTRACT_VERSION_ALREADY_EXISTS:
    'Một phiên bản vừa được tạo đồng thời. Vui lòng thử lại.',
  CONTRACT_VERSION_NOT_FOUND:
    'Không tìm thấy phiên bản hợp đồng hoặc bạn không có quyền truy cập.',
  PARTNER_NOT_FOUND:
    'Không tìm thấy đối tác hoặc đối tác không thuộc tài khoản của bạn.',
};

export function getContractErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (!(error instanceof ApiError)) {
    return fallback;
  }

  const mappedMessage = error.code ? errorMessages[error.code] : undefined;
  if (mappedMessage) {
    return mappedMessage;
  }

  return error.status === 0 ? error.message : fallback;
}
