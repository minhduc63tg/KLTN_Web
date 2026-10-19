import { apiClient } from '@/lib/api/api-client';

import type {
  FinalArtifact,
  FinalArtifactVerification,
} from '../types/final-artifact';

export type FinalArtifactTarget = 'contract' | 'appendix';

function path(type: FinalArtifactTarget, id: string): string {
  return type === 'contract'
    ? `/contracts/${id}/final-artifact`
    : `/appendices/${id}/final-artifact`;
}

export async function getFinalArtifact(
  type: FinalArtifactTarget,
  id: string,
): Promise<FinalArtifact> {
  const { data } = await apiClient.get<FinalArtifact>(path(type, id));
  return data;
}

export async function generateFinalArtifact(
  type: FinalArtifactTarget,
  id: string,
): Promise<FinalArtifact> {
  const { data } = await apiClient.post<FinalArtifact>(path(type, id));
  return data;
}

export async function verifyFinalArtifact(
  artifactId: string,
): Promise<FinalArtifactVerification> {
  const { data } = await apiClient.get<FinalArtifactVerification>(
    `/blockchain/verify/final-artifact/${artifactId}`,
    { timeout: 30_000 },
  );
  return data;
}

export async function verifyFinalArtifactFile(
  artifactId: string,
  file: File,
): Promise<FinalArtifactVerification> {
  const payload = new FormData();
  payload.append('file', file, file.name);
  const { data } = await apiClient.post<FinalArtifactVerification>(
    `/blockchain/verify/final-artifact/${artifactId}/file`,
    payload,
    { timeout: 30_000 },
  );
  return data;
}
