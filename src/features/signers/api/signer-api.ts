import { apiClient } from '@/lib/api/api-client';

import type {
  CreateSignerPayload,
  CreateSignerResponse,
  Invitation,
  SignDocumentPayload,
  Signer,
  SigningAssignmentListParams,
  PaginatedSigningAssignments,
  SigningAssignmentSummary,
  SignerDocumentType,
  StartContractSigningPayload,
} from '../types/signer';

function signerCollectionPath(type: SignerDocumentType, id: string): string {
  return type === 'contract'
    ? `/contracts/${id}/signers`
    : `/appendices/${id}/signers`;
}

export async function listDocumentSigners(
  type: SignerDocumentType,
  documentId: string,
): Promise<Signer[]> {
  const { data } = await apiClient.get<Signer[]>(
    signerCollectionPath(type, documentId),
  );
  return data;
}

export async function createDocumentSigner(
  type: SignerDocumentType,
  documentId: string,
  payload: CreateSignerPayload,
): Promise<CreateSignerResponse> {
  const { data } = await apiClient.post<CreateSignerResponse>(
    signerCollectionPath(type, documentId),
    payload,
  );
  return data;
}

export async function renewSignerInvitation(
  signerId: string,
): Promise<Invitation> {
  const { data } = await apiClient.post<Invitation>(
    `/signers/${signerId}/invitation`,
  );
  return data;
}

export async function removeSigner(signerId: string): Promise<void> {
  await apiClient.delete(`/signers/${signerId}`);
}

export async function startContractSigning(
  contractId: string,
  versionId: string,
): Promise<void> {
  const payload: StartContractSigningPayload = { versionId };
  await apiClient.post(`/contracts/${contractId}/signing/start`, payload);
}

export async function startAppendixSigning(appendixId: string): Promise<void> {
  await apiClient.post(`/appendices/${appendixId}/signing/start`);
}

export async function listMySigningAssignments(
  params: SigningAssignmentListParams,
): Promise<PaginatedSigningAssignments> {
  const { data } = await apiClient.get<PaginatedSigningAssignments>(
    '/signers/me',
    { params },
  );
  return data;
}

export async function getMySigningAssignmentSummary(): Promise<SigningAssignmentSummary> {
  const { data } = await apiClient.get<SigningAssignmentSummary>(
    '/signers/me/summary',
  );
  return data;
}

export async function loadRegisteredSigningDocument(
  signerId: string,
): Promise<Blob> {
  const { data } = await apiClient.get<Blob>(`/signers/${signerId}/document`, {
    responseType: 'blob',
  });
  return data;
}

export async function signAsRegistered(
  signerId: string,
  payload: SignDocumentPayload,
): Promise<Signer> {
  const formData = new FormData();
  formData.set('signature', payload.signature);
  formData.set('consent', String(payload.consent));
  const { data } = await apiClient.post<Signer>(
    `/signers/${signerId}/sign`,
    formData,
  );
  return data;
}

export async function declineAsRegistered(
  signerId: string,
  reason: string,
): Promise<Signer> {
  const { data } = await apiClient.post<Signer>(
    `/signers/${signerId}/decline`,
    { reason },
  );
  return data;
}
