import { ApiError } from '@/lib/api/api-error';

const errorMessages: Record<string, string> = {
  PARTNER_NOT_FOUND: 'Không tìm thấy đối tác hoặc bạn không có quyền truy cập.',
  PARTNER_EMAIL_ALREADY_EXISTS:
    'Email này đã được dùng cho một đối tác khác trong tài khoản của bạn.',
  NO_PARTNER_CHANGES: 'Không có thông tin đối tác nào thay đổi.',
};

export function getPartnerErrorMessage(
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
