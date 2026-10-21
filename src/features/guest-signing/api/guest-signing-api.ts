import { unauthenticatedApiClient } from '@/lib/api/api-client';

import type {
  GuestSignDocumentPayload,
  GuestSigningAuthorization,
  GuestSigningResult,
  OtpChallenge,
  RequestGuestOtpPayload,
  VerifyGuestOtpPayload,
} from '../types/guest-signing';

export async function requestGuestOtp(
  payload: RequestGuestOtpPayload,
): Promise<OtpChallenge> {
  const { data } = await unauthenticatedApiClient.post<OtpChallenge>(
    '/guest-signing/otp/request',
    payload,
  );
  return data;
}

export async function verifyGuestOtp(
  payload: VerifyGuestOtpPayload,
): Promise<GuestSigningAuthorization> {
  const { data } =
    await unauthenticatedApiClient.post<GuestSigningAuthorization>(
      '/guest-signing/otp/verify',
      payload,
    );
  return data;
}

export async function signAsGuest(
  signerId: string,
  payload: GuestSignDocumentPayload,
): Promise<GuestSigningResult> {
  const formData = new FormData();
  formData.set('signature', payload.signature);
  formData.set('guestSigningToken', payload.guestSigningToken);
  formData.set('consent', String(payload.consent));
  const { data } = await unauthenticatedApiClient.post<GuestSigningResult>(
    `/guest-signing/signers/${signerId}/sign`,
    formData,
  );
  return data;
}

export async function loadGuestSigningDocument(
  signerId: string,
  guestSigningToken: string,
): Promise<Blob> {
  const { data } = await unauthenticatedApiClient.get<Blob>(
    `/guest-signing/signers/${signerId}/document`,
    {
      headers: { Authorization: `Bearer ${guestSigningToken}` },
      responseType: 'blob',
    },
  );
  return data;
}

export async function declineAsGuest(
  signerId: string,
  guestSigningToken: string,
  reason: string,
): Promise<GuestSigningResult> {
  const { data } = await unauthenticatedApiClient.post<GuestSigningResult>(
    `/guest-signing/signers/${signerId}/decline`,
    { guestSigningToken, reason },
  );
  return data;
}
