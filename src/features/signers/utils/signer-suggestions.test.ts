import { describe, expect, it } from 'vitest';

import { signerSchema } from '../schemas/signer-schema';
import {
  buildPartnerSignerSuggestion,
  partnerSignerRole,
  signerRoleSuggestions,
} from './signer-suggestions';

describe('buildPartnerSignerSuggestion', () => {
  const partner = { name: 'Công ty ABC', email: 'Contact@ABC.vn' };

  it('prefills the partner as an editable suggestion with a normalized email', () => {
    expect(buildPartnerSignerSuggestion(partner, [])).toEqual({
      source: 'Đối tác',
      name: 'Công ty ABC',
      email: 'contact@abc.vn',
      values: {
        fullName: 'Công ty ABC',
        email: 'contact@abc.vn',
        signerRole: partnerSignerRole,
      },
    });
  });

  it('suggests nothing without a partner or a partner email', () => {
    expect(buildPartnerSignerSuggestion(null, [])).toBeNull();
    expect(buildPartnerSignerSuggestion(undefined, [])).toBeNull();
    expect(
      buildPartnerSignerSuggestion({ name: 'ABC', email: null }, []),
    ).toBeNull();
    expect(
      buildPartnerSignerSuggestion({ name: 'ABC', email: '  ' }, []),
    ).toBeNull();
  });

  it('stops suggesting once that email is already on the signer list', () => {
    expect(
      buildPartnerSignerSuggestion(partner, ['other@x.vn', ' CONTACT@abc.vn ']),
    ).toBeNull();
  });

  it('produces values the signer form accepts, and roles within the length limit', () => {
    const suggestion = buildPartnerSignerSuggestion(partner, []);

    expect(signerSchema.safeParse(suggestion?.values).success).toBe(true);
    for (const role of signerRoleSuggestions) {
      expect(role.length).toBeLessThanOrEqual(100);
    }
    expect(new Set(signerRoleSuggestions).size).toBe(
      signerRoleSuggestions.length,
    );
  });
});
