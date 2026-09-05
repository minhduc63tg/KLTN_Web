import { ApiError } from '@/lib/api/api-error';

const errorMessages: Record<string, string> = {
  USER_NOT_FOUND: 'Không tìm thấy tài khoản người dùng.',
  SELF_ROLE_CHANGE_FORBIDDEN:
    'Bạn không thể tự thay đổi quyền của tài khoản đang đăng nhập.',
  INSUFFICIENT_ROLE: 'Tài khoản hiện tại không có quyền quản trị.',
};

export function getAdminUserErrorMessage(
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
