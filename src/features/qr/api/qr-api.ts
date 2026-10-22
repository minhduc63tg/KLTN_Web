import { apiClient, unauthenticatedApiClient } from '@/lib/api/api-client';

import type {
  IssuePublicVerificationResponse,
  PublicVerificationResponse,
  QrPublication,
} from '../types/qr';
import type { VerificationTargetType } from '@/features/blockchain/types/blockchain';

export const publicVerificationRequestTimeoutMs = 30_000;

const targetPaths: Record<VerificationTargetType, string> = {
  CONTRACT_VERSION: 'contract-version',
  APPENDIX: 'appendix',
  FINAL_ARTIFACT: 'final-artifact',
};

function publicationPath(targetType: VerificationTargetType, id: string) {
  return `/qr/${targetPaths[targetType]}/${encodeURIComponent(id)}`;
}

export async function getQrPublication(
  targetType: VerificationTargetType,
  id: string,
): Promise<QrPublication> {
  const { data } = await apiClient.get<QrPublication>(
    publicationPath(targetType, id),
  );
  return data;
}

export async function ensureQrPublication(
  targetType: VerificationTargetType,
  id: string,
): Promise<void> {
  await apiClient.post(publicationPath(targetType, id));
}

export async function rotateQrPublication(
  targetType: VerificationTargetType,
  id: string,
  expectedRevision: number,
): Promise<QrPublication> {
  const { data } = await apiClient.post<QrPublication>(
    `${publicationPath(targetType, id)}/rotate`,
    { expectedRevision },
  );
  return data;
}

export async function revokeQrPublication(
  targetType: VerificationTargetType,
  id: string,
  expectedRevision: number,
): Promise<QrPublication> {
  const { data } = await apiClient.post<QrPublication>(
    `${publicationPath(targetType, id)}/revoke`,
    { expectedRevision },
  );
  return data;
}

function publicVerificationPath(code: string, suffix = ''): string {
  return `/public/verification/${encodeURIComponent(code.trim())}${suffix}`;
}

function filePayload(file: File): FormData {
  const formData = new FormData();
  formData.append('file', file, file.name);
  return formData;
}

export async function issueContractVersionVerification(
  contractVersionId: string,
): Promise<IssuePublicVerificationResponse> {
  const { data } = await apiClient.post<IssuePublicVerificationResponse>(
    `/qr/contract-version/${contractVersionId}`,
  );
  return data;
}

export async function issueAppendixVerification(
  appendixId: string,
): Promise<IssuePublicVerificationResponse> {
  const { data } = await apiClient.post<IssuePublicVerificationResponse>(
    `/qr/appendix/${appendixId}`,
  );
  return data;
}

export async function verifyPublicDocument(
  code: string,
): Promise<PublicVerificationResponse> {
  const { data } =
    await unauthenticatedApiClient.get<PublicVerificationResponse>(
      publicVerificationPath(code),
      { timeout: publicVerificationRequestTimeoutMs },
    );
  return data;
}

export async function issueFinalArtifactVerification(
  artifactId: string,
): Promise<IssuePublicVerificationResponse> {
  const { data } = await apiClient.post<IssuePublicVerificationResponse>(
    `/qr/final-artifact/${artifactId}`,
  );
  return data;
}

export async function verifyPublicDocumentFile(
  code: string,
  file: File,
): Promise<PublicVerificationResponse> {
  const { data } =
    await unauthenticatedApiClient.post<PublicVerificationResponse>(
      publicVerificationPath(code, '/file'),
      filePayload(file),
      { timeout: publicVerificationRequestTimeoutMs },
    );
  return data;
}
