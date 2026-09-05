import type { AppendixListParams } from '../types/appendix';

export const appendixKeys = {
  all: ['appendices'] as const,
  lists: () => [...appendixKeys.all, 'list'] as const,
  list: (contractId: string, params: AppendixListParams) =>
    [...appendixKeys.lists(), contractId, params] as const,
  contractLists: (contractId: string) =>
    [...appendixKeys.lists(), contractId] as const,
  details: () => [...appendixKeys.all, 'detail'] as const,
  detail: (id: string) => [...appendixKeys.details(), id] as const,
};
