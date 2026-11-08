export function getOtpRemainingSeconds(
  expiresAt: string,
  now = Date.now(),
): number {
  const expiryTime = Date.parse(expiresAt);
  if (!Number.isFinite(expiryTime)) return 0;
  return Math.max(0, Math.ceil((expiryTime - now) / 1000));
}

export function formatOtpRemainingTime(seconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(safeSeconds / 60);
  const remainder = safeSeconds % 60;
  return `${minutes}:${remainder.toString().padStart(2, '0')}`;
}

export function normalizeOtpInput(value: string): string {
  return value.replace(/\D/g, '').slice(0, 6);
}

/** Client-side mirror of the backend's default 60 s OTP resend cooldown. */
export const otpResendCooldownSeconds = 60;

export function getResendCooldownSeconds(
  requestedAt: number | undefined,
  now = Date.now(),
  cooldownSeconds = otpResendCooldownSeconds,
): number {
  if (requestedAt === undefined) return 0;
  return Math.max(
    0,
    Math.ceil((requestedAt + cooldownSeconds * 1000 - now) / 1000),
  );
}
