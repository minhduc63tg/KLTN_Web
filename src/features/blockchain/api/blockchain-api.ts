import { apiClient } from '@/lib/api/api-client';

import type {
  AnchorBatchResponse,
  AppendixVerificationResponse,
  ContractVersionVerificationResponse,
} from '../types/blockchain';

export const anchorRequestTimeoutMs = 30_000;
export const verificationRequestTimeoutMs = 30_000;

export async function releaseMissingAnchor(
  batchId: string,
): Promise<AnchorBatchResponse> {
  const { data } = await apiClient.post<AnchorBatchResponse>(
    `/blockchain/anchors/${batchId}/release-missing`,
    {},
    { timeout: verificationRequestTimeoutMs },
  );
  return data;
}

function filePayload(file: File): FormData {
  const formData = new FormData();
  formData.append('file', file, file.name);
  return formData;
}

export async function anchorContract(
  contractId: string,
): Promise<AnchorBatchResponse> {
  const { data } = await apiClient.post<AnchorBatchResponse>(
    '/blockchain/anchor',
    { contractId },
    { timeout: anchorRequestTimeoutMs },
  );
  return data;
}

export async function anchorAppendix(
  appendixId: string,
): Promise<AnchorBatchResponse> {
  const { data } = await apiClient.post<AnchorBatchResponse>(
    '/blockchain/anchor/appendix',
    { appendixId },
    { timeout: anchorRequestTimeoutMs },
  );
  return data;
}

export async function getAnchorBatch(
  batchId: string,
): Promise<AnchorBatchResponse> {
  const { data } = await apiClient.get<AnchorBatchResponse>(
    `/blockchain/anchors/${batchId}`,
    { timeout: verificationRequestTimeoutMs },
  );
  return data;
}

export async function getLatestContractVersionAnchor(
  contractVersionId: string,
): Promise<AnchorBatchResponse> {
  const { data } = await apiClient.get<AnchorBatchResponse>(
    `/blockchain/anchors/contract-version/${contractVersionId}/latest`,
    { timeout: verificationRequestTimeoutMs },
  );
  return data;
}

export async function getLatestAppendixAnchor(
  appendixId: string,
): Promise<AnchorBatchResponse> {
  const { data } = await apiClient.get<AnchorBatchResponse>(
    `/blockchain/anchors/appendix/${appendixId}/latest`,
    { timeout: verificationRequestTimeoutMs },
  );
  return data;
}

export async function verifyContractVersion(
  contractVersionId: string,
): Promise<ContractVersionVerificationResponse> {
  const { data } = await apiClient.get<ContractVersionVerificationResponse>(
    `/blockchain/verify/contract-version/${contractVersionId}`,
    { timeout: verificationRequestTimeoutMs },
  );
  return data;
}

export async function verifyContractVersionFile(
  contractVersionId: string,
  file: File,
): Promise<ContractVersionVerificationResponse> {
  const { data } = await apiClient.post<ContractVersionVerificationResponse>(
    `/blockchain/verify/contract-version/${contractVersionId}/file`,
    filePayload(file),
    { timeout: verificationRequestTimeoutMs },
  );
  return data;
}

export async function verifyAppendix(
  appendixId: string,
): Promise<AppendixVerificationResponse> {
  const { data } = await apiClient.get<AppendixVerificationResponse>(
    `/blockchain/verify/appendix/${appendixId}`,
    { timeout: verificationRequestTimeoutMs },
  );
  return data;
}

export async function verifyAppendixFile(
  appendixId: string,
  file: File,
): Promise<AppendixVerificationResponse> {
  const { data } = await apiClient.post<AppendixVerificationResponse>(
    `/blockchain/verify/appendix/${appendixId}/file`,
    filePayload(file),
    { timeout: verificationRequestTimeoutMs },
  );
  return data;
}
