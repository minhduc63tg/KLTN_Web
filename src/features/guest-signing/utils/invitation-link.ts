const invitationHashKey = 'invitation';

export function buildGuestSigningUrl(
  origin: string,
  invitationToken: string,
): string {
  const url = new URL('/guest-signing', origin);
  url.hash = new URLSearchParams({
    [invitationHashKey]: invitationToken,
  }).toString();
  return url.toString();
}

export function readGuestInvitationFromHash(hash: string): string {
  const normalizedHash = hash.startsWith('#') ? hash.slice(1) : hash;
  return new URLSearchParams(normalizedHash).get(invitationHashKey) ?? '';
}

/**
 * Accepts either the bare invitation token or the whole link/fragment a guest pasted
 * (for example `https://app/guest-signing#invitation=...`) and returns only the token.
 */
export function normalizeInvitationInput(value: string): string {
  const trimmed = value.trim();
  const hashIndex = trimmed.indexOf('#');
  if (hashIndex >= 0) {
    return readGuestInvitationFromHash(trimmed.slice(hashIndex)) || trimmed;
  }
  if (trimmed.startsWith(`${invitationHashKey}=`)) {
    return readGuestInvitationFromHash(trimmed) || trimmed;
  }
  return trimmed;
}
