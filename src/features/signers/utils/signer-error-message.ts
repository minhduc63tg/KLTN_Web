import { ApiError } from '@/lib/api/api-error';

const errorMessages: Record<string, string> = {
  DOCUMENT_ARCHIVED:
    'Hồ sơ đang lưu trữ. Chủ sở hữu cần khôi phục trước khi thay đổi.',
  DOCUMENT_EXPIRED: 'Đã qua ngày hết hạn của hợp đồng; không thể tiếp tục ký.',
  APPENDIX_PARENT_NOT_SIGNED:
    'Hợp đồng gốc phải ký đủ và chưa hết hạn trước khi mời ký phụ lục.',
  SIGNER_NOT_FOUND: 'Không tìm thấy người ký hoặc bạn không có quyền truy cập.',
  SIGNER_ALREADY_EXISTS: 'Email này đã là người ký của tài liệu.',
  SIGNER_INVITATION_NOT_REQUIRED:
    'Tài khoản đã đăng ký không cần lời mời dành cho khách.',
  SIGNER_NOT_AUTHORIZED: 'Bạn không được chỉ định cho lượt ký này.',
  SIGNER_ALREADY_SIGNED: 'Người ký này đã hoàn tất ký tài liệu.',
  SIGNER_AUTHORIZATION_REQUIRED:
    'Lượt ký chưa ở trạng thái cho phép tài khoản này ký.',
  SIGNER_NOT_REMOVABLE: 'Chỉ người ký đang chờ mới có thể được xoá.',
  SIGNER_REQUIRED: 'Cần thêm ít nhất một người ký trước khi bắt đầu ký.',
  CONTRACT_VERSION_REQUIRED:
    'Cần tạo ít nhất một phiên bản hợp đồng trước khi bắt đầu ký.',
  CONTRACT_VERSION_NOT_FOUND:
    'Phiên bản đã chọn không tồn tại hoặc không thuộc hợp đồng này.',
  CONTRACT_SIGNING_VERSION_NOT_FROZEN:
    'Hợp đồng chưa có phiên bản ký được cố định nên chưa thể ký.',
  CONTRACT_SIGNING_VERSION_INVALID:
    'Phiên bản ký được cố định không còn hợp lệ với hợp đồng này.',
  CONTRACT_NOT_EDITABLE:
    'Danh sách người ký chỉ có thể thay đổi khi hợp đồng còn là bản nháp.',
  APPENDIX_NOT_EDITABLE:
    'Danh sách người ký chỉ có thể thay đổi khi phụ lục còn là bản nháp.',
  CONTRACT_APPENDICES_NOT_EDITABLE:
    'Không thể thay đổi người ký phụ lục khi hợp đồng đang ký, đã hủy hoặc đã lưu trữ.',
  CONTRACT_NOT_FOUND:
    'Không tìm thấy hợp đồng hoặc bạn không có quyền truy cập.',
  APPENDIX_NOT_FOUND:
    'Không tìm thấy phụ lục hoặc bạn không có quyền truy cập.',
  CONTRACT_SIGNING_NOT_OPEN: 'Hợp đồng hiện chưa mở để ký.',
  APPENDIX_SIGNING_NOT_OPEN: 'Phụ lục hiện chưa mở để ký.',
  SIGNING_STATE_CHANGED:
    'Trạng thái ký vừa thay đổi đồng thời. Vui lòng tải lại và thử lại.',
};

export function getSignerErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (!(error instanceof ApiError)) return fallback;
  const mappedMessage = error.code ? errorMessages[error.code] : undefined;
  if (mappedMessage) return mappedMessage;
  return error.status === 0 ? error.message : fallback;
}
