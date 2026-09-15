import { apiClient } from '@/lib/api/api-client';

import type {
  Appendix,
  AppendixListParams,
  CreateAppendixPayload,
  PaginatedAppendices,
  UpdateAppendixPayload,
} from '../types/appendix';

export async function listAppendices(
  contractId: string,
  params: AppendixListParams,
): Promise<PaginatedAppendices> {
  const { data } = await apiClient.get<PaginatedAppendices>(
    `/contracts/${contractId}/appendices`,
    { params },
  );
  return data;
}

export async function getAppendix(id: string): Promise<Appendix> {
  const { data } = await apiClient.get<Appendix>(`/appendices/${id}`);
  return data;
}

export async function createAppendix(
  contractId: string,
  payload: CreateAppendixPayload,
): Promise<Appendix> {
  const formData = toAppendixFormData(payload);
  const { data } = await apiClient.post<Appendix>(
    `/contracts/${contractId}/appendices`,
    formData,
  );
  return data;
}

export async function updateAppendix(
  id: string,
  payload: UpdateAppendixPayload,
): Promise<Appendix> {
  const formData = toAppendixFormData(payload);
  const { data } = await apiClient.patch<Appendix>(
    `/appendices/${id}`,
    formData,
  );
  return data;
}

export async function deleteAppendix(id: string): Promise<void> {
  await apiClient.delete(`/appendices/${id}`);
}

function toAppendixFormData(
  payload: CreateAppendixPayload | UpdateAppendixPayload,
): FormData {
  const formData = new FormData();
  if (payload.code !== undefined) formData.append('code', payload.code);
  if (payload.title !== undefined) formData.append('title', payload.title);
  if (payload.effectiveDate !== undefined) {
    formData.append('effectiveDate', payload.effectiveDate ?? '');
  }
  if (payload.file) formData.append('file', payload.file, payload.file.name);
  return formData;
}
