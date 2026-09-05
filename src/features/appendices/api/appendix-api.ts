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
  const { data } = await apiClient.post<Appendix>(
    `/contracts/${contractId}/appendices`,
    payload,
  );
  return data;
}

export async function updateAppendix(
  id: string,
  payload: UpdateAppendixPayload,
): Promise<Appendix> {
  const { data } = await apiClient.patch<Appendix>(
    `/appendices/${id}`,
    payload,
  );
  return data;
}

export async function deleteAppendix(id: string): Promise<void> {
  await apiClient.delete(`/appendices/${id}`);
}
