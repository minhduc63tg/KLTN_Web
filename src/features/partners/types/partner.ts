import type { PaginatedResponse } from '@/types/pagination';

export interface Partner {
  id: string;
  ownerId: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PartnerListParams {
  page: number;
  limit: number;
  search?: string;
}

export interface CreatePartnerPayload {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
}

export interface UpdatePartnerPayload {
  name?: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
}

export type PaginatedPartners = PaginatedResponse<Partner>;
