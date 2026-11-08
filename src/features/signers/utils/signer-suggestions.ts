import type { SignerFormValues } from '../schemas/signer-schema';

/** Common roles offered as suggestions; the field stays free text. */
export const signerRoleSuggestions = [
  'Bên A',
  'Bên B',
  'Đại diện pháp luật',
  'Người được ủy quyền',
  'Người làm chứng',
  'Người phê duyệt',
] as const;

/** Role stored when the owner adds themselves from the "Tôi cũng là người ký" action. */
export const ownerSignerRole = 'Người tạo tài liệu';
export const partnerSignerRole = 'Đối tác';

export interface SignerSuggestion {
  /** Short label of where the suggestion comes from, e.g. "Đối tác". */
  source: string;
  name: string;
  email: string;
  values: SignerFormValues;
}

interface PartnerLike {
  name: string;
  email: string | null;
}

/**
 * Suggests adding the contract's partner as a signer. Nothing is added automatically: the
 * partner is an organisation or contact, while a signer must be a specific person authorised to
 * sign, so the owner has to confirm the prefilled details first.
 */
export function buildPartnerSignerSuggestion(
  partner: PartnerLike | null | undefined,
  existingSignerEmails: readonly string[],
): SignerSuggestion | null {
  const email = partner?.email?.trim().toLowerCase();
  if (!partner || !email) return null;
  if (
    existingSignerEmails.some((item) => item.trim().toLowerCase() === email)
  ) {
    return null;
  }
  return {
    source: 'Đối tác',
    name: partner.name,
    email,
    values: {
      fullName: partner.name,
      email,
      signerRole: partnerSignerRole,
    },
  };
}
