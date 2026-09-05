import { toDateInputValue } from '@/lib/formatters/date';

import type { AppendixFormValues } from '../schemas/appendix-schema';
import type {
  Appendix,
  CreateAppendixPayload,
  UpdateAppendixPayload,
} from '../types/appendix';

export function toCreateAppendixPayload(
  values: AppendixFormValues,
): CreateAppendixPayload {
  const effectiveDate = values.effectiveDate.trim();

  return {
    code: values.code.trim().toUpperCase(),
    title: values.title.trim(),
    fileUrl: values.fileUrl.trim(),
    fileHash: values.fileHash.trim().toLowerCase(),
    ...(effectiveDate ? { effectiveDate } : {}),
  };
}

export function toUpdateAppendixPayload(
  values: AppendixFormValues,
  appendix: Appendix,
): UpdateAppendixPayload | null {
  const next = {
    code: values.code.trim().toUpperCase(),
    title: values.title.trim(),
    fileUrl: values.fileUrl.trim(),
    fileHash: values.fileHash.trim().toLowerCase(),
    effectiveDate: values.effectiveDate.trim(),
  };
  const payload: UpdateAppendixPayload = {};

  if (next.code !== appendix.code) payload.code = next.code;
  if (next.title !== appendix.title) payload.title = next.title;
  if (next.fileUrl !== appendix.fileUrl) payload.fileUrl = next.fileUrl;
  if (next.fileHash !== appendix.fileHash) payload.fileHash = next.fileHash;
  if (next.effectiveDate !== toDateInputValue(appendix.effectiveDate)) {
    payload.effectiveDate = next.effectiveDate || null;
  }

  return Object.keys(payload).length > 0 ? payload : null;
}
