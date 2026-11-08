import { publicVerificationRoutePrefix } from './public-verification-url';

/** Public codes are base64url strings; legacy hash-only links use a 0x-prefixed hex hash. */
const codePattern = /^[A-Za-z0-9_-]{16,128}$/;
const linkPattern = new RegExp(
  `${publicVerificationRoutePrefix}/([A-Za-z0-9_-]{16,128})(?:[/?#]|$)`,
);

/**
 * Accepts the bare verification code or the whole verification link a person copied from a QR
 * code or message, and returns only the code, or null when nothing usable is found.
 */
export function extractVerificationCode(input: string): string | null {
  const value = input.trim();
  if (!value) return null;
  if (codePattern.test(value)) return value;
  return linkPattern.exec(value)?.[1] ?? null;
}

export function buildVerificationPath(code: string): string {
  return `${publicVerificationRoutePrefix}/${encodeURIComponent(code)}`;
}
