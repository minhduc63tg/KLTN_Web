import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient, unauthenticatedApiClient } from '@/lib/api/api-client';
import { ApiError } from '@/lib/api/api-error';
import {
  downloadGuestFinalDocument,
  getGuestFinalDocument,
  queueGuestFinalDocumentEmail,
  requestReceiptOtp,
  verifyGuestFinalDocument,
  verifyReceiptOtp,
} from './guest-document-api';
vi.mock('@/lib/api/api-client', () => ({
  apiClient: { post: vi.fn() },
  unauthenticatedApiClient: { get: vi.fn(), post: vi.fn() },
}));
describe('Guest final-document API isolation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(apiClient.post).mockResolvedValue({ data: {} });
    vi.mocked(unauthenticatedApiClient.get).mockResolvedValue({ data: {} });
    vi.mocked(unauthenticatedApiClient.post).mockResolvedValue({ data: {} });
  });
  it('requests OTP by bound receipt ID, never submitting an arbitrary email', async () => {
    await requestReceiptOtp('receipt-id');
    await verifyReceiptOtp('receipt-id', '123456');
    expect(unauthenticatedApiClient.post).toHaveBeenNthCalledWith(
      1,
      '/guest-documents/receipt-id/otp/request',
    );
    expect(unauthenticatedApiClient.post).toHaveBeenNthCalledWith(
      2,
      '/guest-documents/receipt-id/otp/verify',
      { otp: '123456' },
    );
    expect(apiClient.post).not.toHaveBeenCalled();
  });
  it('sends the scoped token only in headers and never in URLs or normal account state', async () => {
    await getGuestFinalDocument('receipt-id', 'scoped-token');
    await downloadGuestFinalDocument('receipt-id', 'scoped-token');
    expect(unauthenticatedApiClient.get).toHaveBeenNthCalledWith(
      1,
      '/guest-documents/receipt-id',
      { headers: { Authorization: 'Bearer scoped-token' }, timeout: 30_000 },
    );
    expect(unauthenticatedApiClient.get).toHaveBeenNthCalledWith(
      2,
      '/guest-documents/receipt-id/file',
      {
        headers: { Authorization: 'Bearer scoped-token' },
        timeout: 30_000,
        responseType: 'blob',
      },
    );
  });
  it('verifies only final-artifact endpoints with the same scoped session', async () => {
    await verifyGuestFinalDocument('receipt-id', 'token');
    const file = new File(['%PDF-1.7'], 'final.pdf', {
      type: 'application/pdf',
    });
    await verifyGuestFinalDocument('receipt-id', 'token', file);
    expect(unauthenticatedApiClient.get).toHaveBeenCalledWith(
      '/guest-documents/receipt-id/verification',
      expect.any(Object),
    );
    expect(unauthenticatedApiClient.post).toHaveBeenCalledWith(
      '/guest-documents/receipt-id/verification/file',
      expect.any(FormData),
      expect.objectContaining({ headers: { Authorization: 'Bearer token' } }),
    );
  });
  it('uses authenticated owner email queuing and preserves download error codes from blob responses', async () => {
    await queueGuestFinalDocumentEmail('artifact-id');
    expect(apiClient.post).toHaveBeenCalledWith(
      '/final-artifacts/artifact-id/guest-delivery',
    );
    vi.mocked(unauthenticatedApiClient.get).mockRejectedValueOnce(
      new ApiError('download failed', {
        status: 409,
        details: new Blob(
          [JSON.stringify({ code: 'FINAL_DOCUMENT_HASH_MISMATCH' })],
          { type: 'application/json' },
        ),
      }),
    );
    await expect(
      downloadGuestFinalDocument('receipt-id', 'token'),
    ).rejects.toMatchObject({
      status: 409,
      code: 'FINAL_DOCUMENT_HASH_MISMATCH',
    });
  });
});
