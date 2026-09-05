import { ApiError } from '@/lib/api/api-error';

const errorMessages: Record<string, string> = {
  INVALID_CREDENTIALS: 'Email hoặc mật khẩu không chính xác.',
  EMAIL_ALREADY_EXISTS: 'Email này đã được sử dụng cho một tài khoản khác.',
  CURRENT_PASSWORD_INVALID: 'Mật khẩu hiện tại không chính xác.',
  PASSWORD_UNCHANGED: 'Mật khẩu mới phải khác mật khẩu hiện tại.',
  REFRESH_TOKEN_INVALID: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
  ACCESS_TOKEN_INVALID: 'Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.',
  AUTHENTICATION_REQUIRED: 'Vui lòng đăng nhập để tiếp tục.',
  SESSION_INVALID:
    'Phiên đăng nhập không còn hiệu lực. Vui lòng đăng nhập lại.',
  NO_PROFILE_CHANGES: 'Không có thông tin hồ sơ nào thay đổi.',
};

export function getAuthErrorMessage(error: unknown, fallback: string): string {
  if (!(error instanceof ApiError)) {
    return fallback;
  }

  const mappedMessage = error.code ? errorMessages[error.code] : undefined;

  if (mappedMessage) {
    return mappedMessage;
  }

  return error.status === 0 ? error.message : fallback;
}
