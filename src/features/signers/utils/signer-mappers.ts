import type { SignerFormValues } from '../schemas/signer-schema';
import type { CreateSignerPayload } from '../types/signer';

export function toCreateSignerPayload(
  values: SignerFormValues,
): CreateSignerPayload {
  const signerRole = values.signerRole.trim();
  return {
    fullName: values.fullName.trim(),
    email: values.email.trim().toLowerCase(),
    ...(signerRole ? { signerRole } : {}),
  };
}
