import { apiClient } from '@/lib/api/api-client';

import type {
  CreatePartnerPayload,
  PaginatedPartners,
  Partner,
  PartnerListParams,
  UpdatePartnerPayload,
} from '../types/partner';

export async function listPartners(
  params: PartnerListParams,
): Promise<PaginatedPartners> {
  const { data } = await apiClient.get<PaginatedPartners>('/partners', {
    params,
  });
  return data;
}

export async function getPartner(id: string): Promise<Partner> {
  const { data } = await apiClient.get<Partner>(`/partners/${id}`);
  return data;
}

export async function createPartner(
  payload: CreatePartnerPayload,
): Promise<Partner> {
  const { data } = await apiClient.post<Partner>('/partners', payload);
  return data;
}

export async function updatePartner(
  id: string,
  payload: UpdatePartnerPayload,
): Promise<Partner> {
  const { data } = await apiClient.patch<Partner>(`/partners/${id}`, payload);
  return data;
}

export async function deletePartner(id: string): Promise<void> {
  await apiClient.delete(`/partners/${id}`);
}
