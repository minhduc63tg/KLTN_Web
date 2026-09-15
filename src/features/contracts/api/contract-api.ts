import { apiClient } from '@/lib/api/api-client';

import type {
  Contract,
  ContractListParams,
  CreateContractPayload,
  PaginatedContracts,
  UpdateContractPayload,
} from '../types/contract';
import type {
  ContractVersion,
  CreateContractVersionPayload,
} from '../types/contract-version';

export async function listContracts(
  params: ContractListParams,
): Promise<PaginatedContracts> {
  const { data } = await apiClient.get<PaginatedContracts>('/contracts', {
    params,
  });
  return data;
}

export async function getContract(id: string): Promise<Contract> {
  const { data } = await apiClient.get<Contract>(`/contracts/${id}`);
  return data;
}

export async function createContract(
  payload: CreateContractPayload,
): Promise<Contract> {
  const { data } = await apiClient.post<Contract>('/contracts', payload);
  return data;
}

export async function updateContract(
  id: string,
  payload: UpdateContractPayload,
): Promise<Contract> {
  const { data } = await apiClient.patch<Contract>(`/contracts/${id}`, payload);
  return data;
}

export async function deleteContract(id: string): Promise<void> {
  await apiClient.delete(`/contracts/${id}`);
}

export async function listContractVersions(
  contractId: string,
): Promise<ContractVersion[]> {
  const { data } = await apiClient.get<ContractVersion[]>(
    `/contracts/${contractId}/versions`,
  );
  return data;
}

export async function getContractVersion(
  contractId: string,
  versionId: string,
): Promise<ContractVersion> {
  const { data } = await apiClient.get<ContractVersion>(
    `/contracts/${contractId}/versions/${versionId}`,
  );
  return data;
}

export async function createContractVersion(
  contractId: string,
  payload: CreateContractVersionPayload,
): Promise<ContractVersion> {
  const formData = new FormData();
  formData.append('file', payload.file, payload.file.name);
  if (payload.changeNote) formData.append('changeNote', payload.changeNote);
  const { data } = await apiClient.post<ContractVersion>(
    `/contracts/${contractId}/versions`,
    formData,
  );
  return data;
}
