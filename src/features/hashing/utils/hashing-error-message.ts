import { ApiError } from '@/lib/api/api-error';

const unsupportedFileMessage =
  'Nội dung tệp không phải PDF, PNG hoặc JPEG hợp lệ.';

const errorMessages: Record<string, string> = {
  DOCUMENT_FILE_TYPE_UNSUPPORTED: unsupportedFileMessage,
};

export function getHashingErrorMessage(
  error: unknown,
  fallback = 'Không thể tính hash của tệp. Vui lòng thử lại.',
): string {
  if (!(error instanceof ApiError)) return fallback;
  const mappedMessage = error.code ? errorMessages[error.code] : undefined;
  if (mappedMessage) return mappedMessage;
  if (error.status === 413) return 'Tệp vượt quá giới hạn 20 MiB.';
  if (error.status === 415) return unsupportedFileMessage;
  return error.status === 0 ? error.message : fallback;
}
