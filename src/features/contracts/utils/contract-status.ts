import {
  Archive,
  Ban,
  CalendarX2,
  CircleCheck,
  CircleX,
  Clock3,
  FilePen,
  PenLine,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';

import { toneBadgeClass, type StatusTone } from '@/lib/status-tone';

import type { ContractStatus } from '../types/contract';

export interface ContractStatusPresentation {
  label: string;
  tone: StatusTone;
  icon: LucideIcon;
  className: string;
}

const definitions: Record<
  ContractStatus,
  Omit<ContractStatusPresentation, 'className'>
> = {
  DRAFT: { label: 'Bản nháp', tone: 'neutral', icon: FilePen },
  PENDING_SIGNATURE: { label: 'Chờ ký', tone: 'warning', icon: Clock3 },
  PARTIALLY_SIGNED: { label: 'Đã ký một phần', tone: 'info', icon: PenLine },
  SIGNED: { label: 'Đã ký', tone: 'success', icon: CircleCheck },
  ACTIVE: { label: 'Có hiệu lực', tone: 'success-strong', icon: ShieldCheck },
  EXPIRED: { label: 'Hết hạn', tone: 'orange', icon: CalendarX2 },
  CANCELLED: { label: 'Đã hủy yêu cầu ký', tone: 'neutral', icon: Ban },
  ARCHIVED: { label: 'Lưu trữ', tone: 'neutral', icon: Archive },
  REJECTED: { label: 'Bị từ chối ký', tone: 'destructive', icon: CircleX },
};

export function getContractStatusPresentation(
  status: ContractStatus,
): ContractStatusPresentation {
  const definition = definitions[status];
  return { ...definition, className: toneBadgeClass[definition.tone] };
}
