import type { ContractListParams } from '../types/contract';

export const contractKeys = {
  all: ['contracts'] as const,
  lists: () => [...contractKeys.all, 'list'] as const,
  list: (params: ContractListParams) =>
    [...contractKeys.lists(), params] as const,
  details: () => [...contractKeys.all, 'detail'] as const,
  detail: (id: string) => [...contractKeys.details(), id] as const,
};

export const contractVersionKeys = {
  all: ['contract-versions'] as const,
  lists: () => [...contractVersionKeys.all, 'list'] as const,
  list: (contractId: string) =>
    [...contractVersionKeys.lists(), contractId] as const,
  details: () => [...contractVersionKeys.all, 'detail'] as const,
  detail: (contractId: string, versionId: string) =>
    [...contractVersionKeys.details(), contractId, versionId] as const,
};
