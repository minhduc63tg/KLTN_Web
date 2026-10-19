import { apiClient, unauthenticatedApiClient } from '@/lib/api/api-client';

import type {
  IssuePublicVerificationResponse,
  PublicVerificationResponse,
} from '../types/qr';

export const publicVerificationRequestTimeoutMs = 30_000;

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
