import { apiClient, unauthenticatedApiClient } from '@/lib/api/api-client';
import type { FinalArtifactVerification } from '@/features/final-artifacts/types/final-artifact';
import { ApiError } from '@/lib/api/api-error';

export interface ReceiptChallenge {
  expiresAt: string;
  resendAvailableAt: string;
  message: string;
}
export interface ReceiptAuthorization {
  accessToken: string;
  expiresAt: string;
}
export interface GuestFinalDocument {
  artifactId: string;
  documentCode: string;
  title: string;
  documentType: 'CONTRACT' | 'APPENDIX';
  generatedAt: string;
  fileHash: string;
}
function receiptPath(id: string, suffix = '') {
  return `/guest-documents/${encodeURIComponent(id)}${suffix}`;
}
function options(token: string) {
  return { headers: { Authorization: `Bearer ${token}` }, timeout: 30_000 };
}
export async function requestReceiptOtp(id: string): Promise<ReceiptChallenge> {
  const { data } = await unauthenticatedApiClient.post<ReceiptChallenge>(
    receiptPath(id, '/otp/request'),
  );
  return data;
}
export async function verifyReceiptOtp(
  id: string,
  otp: string,
): Promise<ReceiptAuthorization> {
  const { data } = await unauthenticatedApiClient.post<ReceiptAuthorization>(
    receiptPath(id, '/otp/verify'),
    { otp },
  );
  return data;
}
export async function getGuestFinalDocument(
  id: string,
  token: string,
): Promise<GuestFinalDocument> {
  const { data } = await unauthenticatedApiClient.get<GuestFinalDocument>(
    receiptPath(id),
    options(token),
  );
  return data;
}
export async function downloadGuestFinalDocument(
  id: string,
  token: string,
): Promise<Blob> {
  try {
    const { data } = await unauthenticatedApiClient.get<Blob>(
      receiptPath(id, '/file'),
      { ...options(token), responseType: 'blob' },
    );
    return data;
  } catch (error) {
    if (error instanceof ApiError && error.details instanceof Blob) {
      try {
        const payload: unknown = JSON.parse(await error.details.text());
        if (
          payload &&
          typeof payload === 'object' &&
          'code' in payload &&
          typeof payload.code === 'string'
        )
          throw new ApiError('PDF download failed.', {
            status: error.status,
            code: payload.code,
          });
      } catch (parsedError) {
        if (parsedError instanceof ApiError) throw parsedError;
      }
    }
    throw error;
  }
}
export async function verifyGuestFinalDocument(
  id: string,
  token: string,
  file?: File,
): Promise<FinalArtifactVerification> {
  if (!file) {
    const { data } =
      await unauthenticatedApiClient.get<FinalArtifactVerification>(
        receiptPath(id, '/verification'),
        options(token),
      );
    return data;
  }
  const form = new FormData();
  form.append('file', file, file.name);
  const { data } =
    await unauthenticatedApiClient.post<FinalArtifactVerification>(
      receiptPath(id, '/verification/file'),
      form,
      options(token),
    );
  return data;
}
export async function queueGuestFinalDocumentEmail(
  artifactId: string,
): Promise<{
  queuedCount: number;
  guestCount: number;
  cooldownMinutes: number;
}> {
  const { data } = await apiClient.post<{
    queuedCount: number;
    guestCount: number;
    cooldownMinutes: number;
  }>(`/final-artifacts/${encodeURIComponent(artifactId)}/guest-delivery`);
  return data;
}
