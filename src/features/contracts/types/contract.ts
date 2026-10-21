import type { PaginatedResponse } from '@/types/pagination';

export const contractStatuses = [
  'DRAFT',
  'PENDING_SIGNATURE',
  'PARTIALLY_SIGNED',
  'SIGNED',
  'ACTIVE',
  'EXPIRED',
  'CANCELLED',
  'REJECTED',
  'ARCHIVED',
] as const;

// Only states produced by the current workflow are offered as filters. Legacy
// values remain in ContractStatus so older records can still be rendered.
export const contractWorkflowStatuses = [
  'DRAFT',
  'PENDING_SIGNATURE',
  'PARTIALLY_SIGNED',
  'SIGNED',
  'ACTIVE',
  'EXPIRED',
  'CANCELLED',
  'REJECTED',
] as const;

export type ContractStatus = (typeof contractStatuses)[number];
export type FinalizationStatus =
  'NOT_STARTED' | 'PENDING' | 'PROCESSING' | 'READY' | 'FAILED';

export interface ContractPartner {
  id: string;
  name: string;
  email: string | null;
}

export interface Contract {
  archivedAt?: string | null;
  closedAt?: string | null;
  closureReason?: string | null;
  id: string;
  code: string;
  title: string;
  status: ContractStatus;
  partnerId: string | null;
  createdBy: string;
  signingVersionId: string | null;
  effectiveDate: string | null;
  expiryDate: string | null;
  extractedData: unknown | null;
  finalizationStatus: FinalizationStatus;
  finalizationAttempts: number;
  finalizationError: string | null;
  partner: ContractPartner | null;
  versionCount: number;
  appendixCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ContractListParams {
  archive?: 'working' | 'archived' | 'all';
  page: number;
  limit: number;
  status?: ContractStatus;
  partnerId?: string;
  search?: string;
}

export interface CreateContractPayload {
  code: string;
  title: string;
  partnerId?: string;
  effectiveDate?: string;
  expiryDate?: string;
}

export interface UpdateContractPayload {
  title?: string;
  partnerId?: string | null;
  effectiveDate?: string | null;
  expiryDate?: string | null;
}

export type PaginatedContracts = PaginatedResponse<Contract>;
