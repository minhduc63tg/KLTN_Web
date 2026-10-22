import { apiClient } from '@/lib/api/api-client';
import type { AnchorBatchResponse, AnchorStatus } from '../types/blockchain';

export interface AnchorOperation {
  batch: AnchorBatchResponse;
  documentLabel: string | null;
  needsAttention: boolean;
  canCheck: boolean;
  canRebroadcast: boolean;
}
export interface AnchorOperationsParams {
  page: number;
  limit: number;
  view: 'ALL' | 'ATTENTION';
  deployment: 'CURRENT' | 'ALL';
  status?: AnchorStatus;
  search?: string;
}
export interface AnchorOperationsResponse {
  data: AnchorOperation[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  serverTime: string;
  workerEnabled: boolean;
  blockchainConfigured: boolean;
  maxRebroadcastAttempts: number;
  identityAvailable: boolean;
  currentChainInstanceId: string | null;
}
export const anchorOperationsKeys = {
  all: ['blockchain', 'operations'] as const,
  list: (params: AnchorOperationsParams) =>
    ['blockchain', 'operations', params] as const,
};
export async function listAnchorOperations(params: AnchorOperationsParams) {
  const { data } = await apiClient.get<AnchorOperationsResponse>(
    '/blockchain/operations',
    { params },
  );
  return data;
}
export async function actOnAnchor(id: string, action: 'check' | 'rebroadcast') {
  const { data } = await apiClient.post<AnchorOperation>(
    `/blockchain/operations/${id}/${action}`,
    {},
    { timeout: 120_000 },
  );
  return data;
}
