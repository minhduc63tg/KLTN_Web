export const publicVerificationRoutePrefix = '/verify';

export function createPublicVerificationUrl(
  verificationCode: string,
  publicOrigin: string,
): string {
  const route = `${publicVerificationRoutePrefix}/${encodeURIComponent(
    verificationCode.trim(),
  )}`;
  return new URL(route, `${publicOrigin.replace(/\/+$/, '')}/`).toString();
}
