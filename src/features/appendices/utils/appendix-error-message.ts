import { ApiError } from '@/lib/api/api-error';

const errorMessages: Record<string, string> = {
  DOCUMENT_ARCHIVED:
    'Hồ sơ đang lưu trữ. Chủ sở hữu cần khôi phục trước khi thay đổi.',
  DOCUMENT_EXPIRED:
    'Đã qua ngày hết hạn của hợp đồng; không thể mở hoặc tiếp tục yêu cầu ký.',
  APPENDIX_NOT_FOUND:
    'Không tìm thấy phụ lục hoặc bạn không có quyền truy cập.',
  APPENDIX_CODE_ALREADY_EXISTS:
    'Mã phụ lục này đã được sử dụng trong hợp đồng.',
  APPENDIX_NOT_EDITABLE:
    'Phụ lục đã bắt đầu ký hoặc đã hoàn tất nên không thể thay đổi.',
  CONTRACT_APPENDICES_NOT_EDITABLE:
    'Không thể thay đổi phụ lục khi hợp đồng đang ký, đã hủy hoặc đã lưu trữ.',
  NO_APPENDIX_CHANGES: 'Không có thông tin phụ lục nào thay đổi.',
  CONTRACT_NOT_FOUND:
    'Không tìm thấy hợp đồng hoặc bạn không có quyền truy cập.',
  CONTRACT_NOT_EDITABLE: 'Hợp đồng hiện không cho phép thay đổi phụ lục.',
};

export function getAppendixErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (!(error instanceof ApiError)) return fallback;
  const mappedMessage = error.code ? errorMessages[error.code] : undefined;
  if (mappedMessage) return mappedMessage;
  return error.status === 0 ? error.message : fallback;
}
