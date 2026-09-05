import type { PartnerFormValues } from '../schemas/partner-schema';
import type {
  CreatePartnerPayload,
  Partner,
  UpdatePartnerPayload,
} from '../types/partner';

export function toCreatePartnerPayload(
  values: PartnerFormValues,
): CreatePartnerPayload {
  const email = values.email.trim().toLowerCase();
  const phone = values.phone.trim();
  const address = values.address.trim();

  return {
    name: values.name.trim(),
    ...(email ? { email } : {}),
    ...(phone ? { phone } : {}),
    ...(address ? { address } : {}),
  };
}

export function toUpdatePartnerPayload(
  values: PartnerFormValues,
  partner: Partner,
): UpdatePartnerPayload | null {
  const next = {
    name: values.name.trim(),
    email: values.email.trim().toLowerCase(),
    phone: values.phone.trim(),
    address: values.address.trim(),
  };
  const payload: UpdatePartnerPayload = {};

  if (next.name !== partner.name) {
    payload.name = next.name;
  }

  if (next.email !== (partner.email ?? '')) {
    payload.email = next.email || null;
  }

  if (next.phone !== (partner.phone ?? '')) {
    payload.phone = next.phone || null;
  }

  if (next.address !== (partner.address ?? '')) {
    payload.address = next.address || null;
  }

  return Object.keys(payload).length > 0 ? payload : null;
}
