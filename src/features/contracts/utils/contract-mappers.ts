import type { ContractFormValues } from '../schemas/contract-schema';
import type { ContractVersionFormValues } from '../schemas/contract-version-schema';
import type {
  Contract,
  CreateContractPayload,
  UpdateContractPayload,
} from '../types/contract';
import type { CreateContractVersionPayload } from '../types/contract-version';

export function toDateInputValue(value: string | null): string {
  return value?.slice(0, 10) ?? '';
}

export function toCreateContractPayload(
  values: ContractFormValues,
): CreateContractPayload {
  const partnerId = values.partnerId.trim();
  const effectiveDate = values.effectiveDate.trim();
  const expiryDate = values.expiryDate.trim();

  return {
    code: values.code.trim().toUpperCase(),
    title: values.title.trim(),
    ...(partnerId ? { partnerId } : {}),
    ...(effectiveDate ? { effectiveDate } : {}),
    ...(expiryDate ? { expiryDate } : {}),
  };
}

export function toUpdateContractPayload(
  values: ContractFormValues,
  contract: Contract,
): UpdateContractPayload | null {
  const next = {
    title: values.title.trim(),
    partnerId: values.partnerId.trim(),
    effectiveDate: values.effectiveDate.trim(),
    expiryDate: values.expiryDate.trim(),
  };
  const payload: UpdateContractPayload = {};

  if (next.title !== contract.title) {
    payload.title = next.title;
  }

  if (next.partnerId !== (contract.partnerId ?? '')) {
    payload.partnerId = next.partnerId || null;
  }

  if (next.effectiveDate !== toDateInputValue(contract.effectiveDate)) {
    payload.effectiveDate = next.effectiveDate || null;
  }

  if (next.expiryDate !== toDateInputValue(contract.expiryDate)) {
    payload.expiryDate = next.expiryDate || null;
  }

  return Object.keys(payload).length > 0 ? payload : null;
}

export function toCreateContractVersionPayload(
  values: ContractVersionFormValues,
): CreateContractVersionPayload {
  const changeNote = values.changeNote.trim();

  return {
    fileUrl: values.fileUrl.trim(),
    fileHash: values.fileHash.trim().toLowerCase(),
    ...(changeNote ? { changeNote } : {}),
  };
}
