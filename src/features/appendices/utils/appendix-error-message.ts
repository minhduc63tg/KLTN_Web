import { ApiError } from '@/lib/api/api-error';

const errorMessages: Record<string, string> = {
  APPENDIX_NOT_FOUND:
    'Không tìm thấy phụ lục hoặc bạn không có quyền truy cập.',
  APPENDIX_CODE_ALREADY_EXISTS:
    'Mã phụ lục này đã được sử dụng trong hợp đồng.',
  APPENDIX_NOT_EDITABLE:
    'Chỉ phụ lục bản nháp thuộc hợp đồng bản nháp mới có thể thay đổi.',
  NO_APPENDIX_CHANGES: 'Không có thông tin phụ lục nào thay đổi.',
  CONTRACT_NOT_FOUND:
    'Không tìm thấy hợp đồng hoặc bạn không có quyền truy cập.',
  CONTRACT_NOT_EDITABLE:
    'Chỉ có thể thay đổi phụ lục khi hợp đồng còn là bản nháp.',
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
