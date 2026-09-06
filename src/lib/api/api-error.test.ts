import { describe, expect, it } from 'vitest';

import { ApiError, normalizeApiError } from './api-error';

function axiosError(status: number | undefined, data?: unknown): unknown {
  return {
    isAxiosError: true,
    response:
      status === undefined
        ? undefined
        : {
            status,
            data,
          },
  };
}

describe('API error normalization', () => {
  it('keeps an existing normalized error unchanged', () => {
    const error = new ApiError('Known', { status: 409, code: 'CONFLICT' });
    expect(normalizeApiError(error)).toBe(error);
  });

  it('reads a machine code and joins backend validation messages', () => {
    const result = normalizeApiError(
      axiosError(400, {
        message: ['Email không hợp lệ.', 'Tên không được để trống.'],
        code: 'VALIDATION_ERROR',
      }),
    );

    expect(result).toMatchObject({
      status: 400,
      code: 'VALIDATION_ERROR',
      message: 'Email không hợp lệ. Tên không được để trống.',
    });
  });

  it('uses a safe message for server errors without a public message', () => {
    const result = normalizeApiError(axiosError(500, { error: 'internal' }));

    expect(result.status).toBe(500);
    expect(result.message).toBe(
      'Yêu cầu không thể được xử lý. Vui lòng thử lại.',
    );
  });

  it('distinguishes network failures from unexpected errors', () => {
    expect(normalizeApiError(axiosError(undefined)).message).toBe(
      'Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng.',
    );
    expect(normalizeApiError(new Error('secret internal detail')).message).toBe(
      'Đã xảy ra lỗi không mong muốn. Vui lòng thử lại.',
    );
  });
});
