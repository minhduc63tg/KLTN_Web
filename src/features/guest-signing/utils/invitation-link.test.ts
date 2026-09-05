import { describe, expect, it } from 'vitest';

import {
  buildGuestSigningUrl,
  readGuestInvitationFromHash,
} from './invitation-link';

describe('guest invitation link', () => {
  it('keeps the opaque invitation in the URL fragment', () => {
    const url = new URL(
      buildGuestSigningUrl('https://contracts.example.com', 'abc_123-token'),
    );

    expect(url.pathname).toBe('/guest-signing');
    expect(url.search).toBe('');
    expect(readGuestInvitationFromHash(url.hash)).toBe('abc_123-token');
  });

  it('returns an empty token when the fragment does not contain an invitation', () => {
    expect(readGuestInvitationFromHash('#section=details')).toBe('');
  });
});
