import type { Signer } from '@/features/signers/types/signer';
import type { SigningDocument } from '@/features/signers/types/signer';

export interface RequestGuestOtpPayload {
  invitationToken: string;
}

export interface VerifyGuestOtpPayload extends RequestGuestOtpPayload {
  otp: string;
}

export interface OtpChallenge {
  expiresAt: string;
  developmentOtp?: string;
  /** Set by the client when the OTP was requested; used for the resend cooldown. */
  requestedAt?: number;
}

export interface GuestSigningAuthorization {
  guestSigningToken: string;
  expiresAt: string;
  signerId: string;
  contractId: string;
  appendixId: string | null;
  document: SigningDocument;
}

export interface GuestSignDocumentPayload {
  signature: File;
  consent: true;
  guestSigningToken: string;
}

export type GuestSigningResult = Signer;
