import type { PaginatedResponse } from '@/types/pagination';
import type { FinalizationStatus } from '@/features/contracts/types/contract';

export const appendixStatuses = [
  'DRAFT',
  'PENDING_SIGNATURE',
  'SIGNED',
  'ACTIVE',
  'EXPIRED',
  'CANCELLED',
  'REJECTED',
  'ARCHIVED',
] as const;

export type AppendixStatus = (typeof appendixStatuses)[number];

export interface Appendix {
  archivedAt?: string | null;
  closedAt?: string | null;
  closureReason?: string | null;
  expiryDate?: string | null;
  parentArchivedAt?: string | null;
  id: string;
  contractId: string;
  code: string;
  title: string;
  status: AppendixStatus;
  fileUrl: string;
  fileHash: string;
  effectiveDate: string | null;
  finalizationStatus: FinalizationStatus;
  finalizationAttempts: number;
  finalizationError: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface AppendixListParams {
  archive?: 'working' | 'archived' | 'all';
  page: number;
  limit: number;
  status?: AppendixStatus;
  search?: string;
}

export interface CreateAppendixPayload {
  code: string;
  title: string;
  file: File;
  effectiveDate?: string;
}

export interface UpdateAppendixPayload {
  code?: string;
  title?: string;
  file?: File;
  effectiveDate?: string | null;
}

export type PaginatedAppendices = PaginatedResponse<Appendix>;
