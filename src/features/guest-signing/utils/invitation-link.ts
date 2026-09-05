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
