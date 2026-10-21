import { ApiError } from '@/lib/api/api-error';

const errorMessages: Record<string, string> = {
  DOCUMENT_ARCHIVED:
    'Hồ sơ đang lưu trữ. Chủ sở hữu cần khôi phục trước khi thay đổi.',
  DOCUMENT_EXPIRED:
    'Đã qua ngày hết hạn của hợp đồng; không thể mở hoặc tiếp tục yêu cầu ký.',
  OTP_DELIVERY_NOT_CONFIGURED:
    'Hệ thống chưa cấu hình kênh gửi OTP. Vui lòng liên hệ người quản lý hợp đồng.',
  OTP_RESEND_TOO_SOON: 'Bạn vừa yêu cầu OTP. Vui lòng đợi trước khi gửi lại.',
  SIGNING_INVITATION_INVALID:
    'Lời mời không hợp lệ, đã được sử dụng hoặc đã bị thay thế.',
  SIGNING_INVITATION_EXPIRED:
    'Lời mời ký đã hết hạn. Vui lòng yêu cầu người quản lý gửi lời mời mới.',
  SIGNING_INVITATION_NOT_PENDING:
    'Lượt ký này không còn ở trạng thái chờ xác thực.',
  OTP_EXPIRED: 'OTP chưa được yêu cầu hoặc đã hết hạn. Vui lòng gửi lại OTP.',
  OTP_INVALID: 'OTP không chính xác.',
  OTP_ATTEMPTS_EXCEEDED:
    'Bạn đã nhập sai OTP quá số lần cho phép. Vui lòng yêu cầu OTP mới.',
  OTP_ALREADY_USED: 'OTP này đã được sử dụng. Vui lòng bắt đầu lại.',
  GUEST_SIGNING_TOKEN_INVALID:
    'Phiên ký dành cho khách không hợp lệ hoặc đã hết hạn.',
  GUEST_SIGNING_TOKEN_SCOPE_INVALID:
    'Phiên ký này không được cấp cho lượt ký đã chọn.',
  SIGNER_NOT_FOUND: 'Không tìm thấy lượt ký.',
  SIGNER_ALREADY_SIGNED: 'Lượt ký này đã được hoàn tất.',
  SIGNER_AUTHORIZATION_REQUIRED:
    'Lượt ký chưa hoàn tất bước xác thực bắt buộc.',
  CONTRACT_SIGNING_NOT_OPEN: 'Hợp đồng hiện chưa mở để ký.',
  APPENDIX_SIGNING_NOT_OPEN: 'Phụ lục hiện chưa mở để ký.',
  SIGNING_STATE_CHANGED:
    'Trạng thái ký vừa thay đổi đồng thời. Vui lòng kiểm tra lại.',
};

export function getGuestSigningErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (!(error instanceof ApiError)) return fallback;
  const mappedMessage = error.code ? errorMessages[error.code] : undefined;
  if (mappedMessage) return mappedMessage;
  return error.status === 0 ? error.message : fallback;
}
