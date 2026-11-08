import { getGuestSigningErrorMessage } from './guest-signing-error-message';

export type GuestSessionRecoveryResult<TChallenge> =
  { ok: true; challenge: TChallenge } | { ok: false; message: string };

/**
 * Requests a fresh OTP to recover an expiring signing session. The caller must discard the
 * current session only when this succeeds, so a failed request never wipes the guest's work.
 */
export async function recoverGuestSession<TChallenge>(
  invitationToken: string | null,
  requestOtp: (invitationToken: string) => Promise<TChallenge>,
): Promise<GuestSessionRecoveryResult<TChallenge>> {
  if (!invitationToken) {
    return {
      ok: false,
      message: 'Không còn liên kết phục hồi. Hãy mở lại email mời ký.',
    };
  }
  try {
    return { ok: true, challenge: await requestOtp(invitationToken) };
  } catch (error) {
    return {
      ok: false,
      message: getGuestSigningErrorMessage(
        error,
        'Không thể gửi OTP mới. Vui lòng thử lại.',
      ),
    };
  }
}
