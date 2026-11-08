import { describe, expect, it } from 'vitest';

import { ApiError } from '@/lib/api/api-error';

import {
  ownerDeliveryErrorMessage,
  receiptErrorMessage,
} from './guest-document-ux';

const error = (status: number, code?: string) =>
  new ApiError('backend message', { status, code });

describe('receiptErrorMessage for the guest pickup flow', () => {
  it('explains unsupported or oversized files chosen for the stored-file check', () => {
    expect(
      receiptErrorMessage(error(415, 'FINAL_ARTIFACT_FILE_TYPE_UNSUPPORTED')),
    ).toContain('PDF, PNG hoặc JPEG');
    expect(receiptErrorMessage(error(413))).toContain('quá lớn');
  });

  it('reassures the guest when storage is temporarily unavailable', () => {
    expect(
      receiptErrorMessage(error(503, 'GUEST_DOCUMENT_DOWNLOAD_UNAVAILABLE')),
    ).toContain('không bị thay đổi');
  });

  it('surfaces a network failure instead of a generic message', () => {
    expect(
      receiptErrorMessage(new ApiError('Mất kết nối', { status: 0 })),
    ).toBe('Mất kết nối');
  });
});

describe('ownerDeliveryErrorMessage for queueing a guest email', () => {
  it('does not use the guest OTP wording when the owner session expired', () => {
    const message = ownerDeliveryErrorMessage(error(401));

    expect(message).toContain('đăng nhập');
    expect(message).not.toContain('OTP');
  });

  it('explains a final PDF that is not ready and a state change', () => {
    expect(
      ownerDeliveryErrorMessage(error(409, 'FINAL_DOCUMENT_NOT_READY')),
    ).toContain('chưa sẵn sàng');
    expect(
      ownerDeliveryErrorMessage(error(409, 'GUEST_DOCUMENT_STATE_CHANGED')),
    ).toContain('tải lại');
  });

  it('falls back safely for unknown failures', () => {
    expect(ownerDeliveryErrorMessage(new Error('boom'))).toContain('Chưa thể');
  });
});
