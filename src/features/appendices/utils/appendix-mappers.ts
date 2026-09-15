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
    file: values.file!,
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
    effectiveDate: values.effectiveDate.trim(),
  };
  const payload: UpdateAppendixPayload = {};

  if (next.code !== appendix.code) payload.code = next.code;
  if (next.title !== appendix.title) payload.title = next.title;
  if (values.file) payload.file = values.file;
  if (next.effectiveDate !== toDateInputValue(appendix.effectiveDate)) {
    payload.effectiveDate = next.effectiveDate || null;
  }

  return Object.keys(payload).length > 0 ? payload : null;
}
