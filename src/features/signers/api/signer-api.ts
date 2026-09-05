import { apiClient } from '@/lib/api/api-client';

import type {
  CreateSignerPayload,
  CreateSignerResponse,
  Invitation,
  SignDocumentPayload,
  Signer,
  SignerDocumentType,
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

export async function startDocumentSigning(
  type: SignerDocumentType,
  documentId: string,
): Promise<void> {
  const path =
    type === 'contract'
      ? `/contracts/${documentId}/signing/start`
      : `/appendices/${documentId}/signing/start`;
  await apiClient.post(path);
}

export async function listMySigningAssignments(): Promise<Signer[]> {
  const { data } = await apiClient.get<Signer[]>('/signers/me');
  return data;
}

export async function signAsRegistered(
  signerId: string,
  payload: SignDocumentPayload,
): Promise<Signer> {
  const { data } = await apiClient.post<Signer>(
    `/signers/${signerId}/sign`,
    payload,
  );
  return data;
}
