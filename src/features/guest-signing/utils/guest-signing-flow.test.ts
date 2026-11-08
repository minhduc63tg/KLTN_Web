import { describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api/api-error';

import { guestInvitationSchema } from '../schemas/guest-signing-schema';
import { recoverGuestSession } from './guest-session-recovery';
import {
  getGuestSigningErrorMessage,
  guestSigningErrorCodes,
  guestSigningUnknownOutcomeMessage,
  isGuestSigningClosedError,
  isGuestSigningOutcomeUnknown,
  isGuestSigningSessionError,
} from './guest-signing-error-message';
import {
  buildGuestSigningUrl,
  normalizeInvitationInput,
} from './invitation-link';
import { getResendCooldownSeconds } from './otp-expiry';

const apiError = (code: string, status = 409) =>
  new ApiError('backend message', { status, code });

/** Every error code the backend can raise on the guest signing paths (signers.service.ts). */
const backendGuestCodes = [
  'DOCUMENT_ARCHIVED',
  'DOCUMENT_EXPIRED',
  'DOCUMENT_HASH_MISMATCH',
  'DOCUMENT_FILE_TYPE_UNSUPPORTED',
  'OTP_DELIVERY_NOT_CONFIGURED',
  'OTP_RESEND_TOO_SOON',
  'SIGNATURE_FILE_TYPE_UNSUPPORTED',
  'SIGNING_INVITATION_INVALID',
  'SIGNING_INVITATION_EXPIRED',
  'SIGNING_INVITATION_NOT_PENDING',
  'SIGNING_DOCUMENT_NOT_ACKNOWLEDGED',
  'SIGNING_DOCUMENT_UNAVAILABLE',
  'SIGNING_DOCUMENT_FILE_UNAVAILABLE',
  'SIGNING_DOCUMENT_HASH_UNAVAILABLE',
  'STORED_RESOURCE_DOWNLOAD_FAILED',
  'OTP_EXPIRED',
  'OTP_INVALID',
  'OTP_ATTEMPTS_EXCEEDED',
  'OTP_ALREADY_USED',
  'GUEST_SIGNING_TOKEN_INVALID',
  'GUEST_SIGNING_TOKEN_SCOPE_INVALID',
  'SIGNER_NOT_FOUND',
  'SIGNER_NOT_AUTHORIZED',
  'SIGNER_ALREADY_SIGNED',
  'SIGNER_AUTHORIZATION_REQUIRED',
  'CONTRACT_SIGNING_NOT_OPEN',
  'APPENDIX_SIGNING_NOT_OPEN',
  'SIGNING_STATE_CHANGED',
];

describe('guest signing error messages', () => {
  it('has a Vietnamese message for every backend guest code', () => {
    for (const code of backendGuestCodes) {
      expect(guestSigningErrorCodes).toContain(code);
      const message = getGuestSigningErrorMessage(apiError(code), 'fallback');
      expect(message).not.toBe('fallback');
      expect(message).not.toBe('backend message');
    }
  });

  it('tells a guest not to sign a document whose hash no longer matches', () => {
    expect(
      getGuestSigningErrorMessage(apiError('DOCUMENT_HASH_MISMATCH'), 'x'),
    ).toContain('Đừng ký');
  });

  it('explains upload and throttling failures that carry no backend code', () => {
    expect(
      getGuestSigningErrorMessage(new ApiError('x', { status: 413 }), 'f'),
    ).toContain('5 MiB');
    expect(
      getGuestSigningErrorMessage(new ApiError('x', { status: 422 }), 'f'),
    ).toContain('PNG hoặc JPEG');
    expect(
      getGuestSigningErrorMessage(new ApiError('x', { status: 429 }), 'f'),
    ).toContain('quá nhanh');
    expect(
      getGuestSigningErrorMessage(new ApiError('x', { status: 500 }), 'f'),
    ).toBe('f');
    expect(getGuestSigningErrorMessage(new Error('x'), 'f')).toBe('f');
  });

  it('treats only finished or closed requests as terminal', () => {
    for (const code of [
      'SIGNER_ALREADY_SIGNED',
      'DOCUMENT_EXPIRED',
      'CONTRACT_SIGNING_NOT_OPEN',
      'APPENDIX_SIGNING_NOT_OPEN',
    ]) {
      expect(isGuestSigningClosedError(apiError(code))).toBe(true);
    }
    expect(isGuestSigningClosedError(apiError('SIGNING_STATE_CHANGED'))).toBe(
      false,
    );
    expect(isGuestSigningClosedError(apiError('OTP_INVALID', 401))).toBe(false);
    expect(isGuestSigningClosedError(new Error('x'))).toBe(false);
  });

  it('recognises an expired guest session so retrying the download is not offered', () => {
    expect(
      isGuestSigningSessionError(apiError('GUEST_SIGNING_TOKEN_INVALID', 401)),
    ).toBe(true);
    expect(isGuestSigningSessionError(apiError('SIGNER_NOT_FOUND', 404))).toBe(
      false,
    );
  });

  it('flags a missing response as an unknown outcome, never as a plain failure', () => {
    expect(
      isGuestSigningOutcomeUnknown(new ApiError('offline', { status: 0 })),
    ).toBe(true);
    expect(
      isGuestSigningOutcomeUnknown(apiError('SIGNER_ALREADY_SIGNED')),
    ).toBe(false);
    expect(guestSigningUnknownOutcomeMessage).toContain(
      'có thể đã được ghi nhận',
    );
  });
});

describe('normalizeInvitationInput', () => {
  const token = 'A1b2C3d4'.repeat(6);

  it('returns a bare token unchanged and trims whitespace', () => {
    expect(normalizeInvitationInput(`  ${token}\n`)).toBe(token);
  });

  it('extracts the token from a whole pasted link or fragment', () => {
    const link = buildGuestSigningUrl('https://app.example.com', token);
    expect(normalizeInvitationInput(link)).toBe(token);
    expect(normalizeInvitationInput(`#invitation=${token}`)).toBe(token);
    expect(normalizeInvitationInput(`invitation=${token}`)).toBe(token);
  });

  it('lets the invitation schema accept a pasted link', () => {
    const link = buildGuestSigningUrl('https://app.example.com', token);
    const parsed = guestInvitationSchema.safeParse({ invitationToken: link });
    expect(parsed.success).toBe(true);
    expect(parsed.success && parsed.data.invitationToken).toBe(token);
    expect(
      guestInvitationSchema.safeParse({ invitationToken: 'x'.repeat(3000) })
        .success,
    ).toBe(false);
  });
});

describe('getResendCooldownSeconds', () => {
  it('counts down from the moment the OTP was requested', () => {
    expect(getResendCooldownSeconds(1_000, 1_000)).toBe(60);
    expect(getResendCooldownSeconds(1_000, 31_000)).toBe(30);
    expect(getResendCooldownSeconds(1_000, 61_000)).toBe(0);
    expect(getResendCooldownSeconds(1_000, 500_000)).toBe(0);
  });

  it('does not block resending when the request time is unknown', () => {
    expect(getResendCooldownSeconds(undefined, 1_000)).toBe(0);
  });
});

describe('recoverGuestSession', () => {
  it('returns the new challenge only when the OTP request succeeds', async () => {
    const requestOtp = vi.fn().mockResolvedValue({ expiresAt: 'later' });

    await expect(recoverGuestSession('token', requestOtp)).resolves.toEqual({
      ok: true,
      challenge: { expiresAt: 'later' },
    });
    expect(requestOtp).toHaveBeenCalledWith('token');
  });

  it('reports a readable failure instead of throwing, so the caller keeps its session', async () => {
    const requestOtp = vi
      .fn()
      .mockRejectedValue(apiError('OTP_RESEND_TOO_SOON', 429));

    const result = await recoverGuestSession('token', requestOtp);

    expect(result).toEqual({
      ok: false,
      message: expect.stringContaining('đợi'),
    });
  });

  it('explains when the invitation link is no longer available', async () => {
    const requestOtp = vi.fn();

    const result = await recoverGuestSession(null, requestOtp);

    expect(result.ok).toBe(false);
    expect(requestOtp).not.toHaveBeenCalled();
  });
});
