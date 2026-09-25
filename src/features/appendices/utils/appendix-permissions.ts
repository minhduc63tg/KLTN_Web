import type { ContractStatus } from '@/features/contracts/types/contract';

const appendixManageableContractStatuses: readonly ContractStatus[] = [
  'DRAFT',
  'SIGNED',
  'ACTIVE',
  'EXPIRED',
];

export function canManageAppendicesForContract(
  status: ContractStatus,
): boolean {
  return appendixManageableContractStatuses.includes(status);
}

export function getAppendixChangesDisabledReason(
  status: ContractStatus,
): string | undefined {
  if (canManageAppendicesForContract(status)) return undefined;
  if (status === 'PENDING_SIGNATURE' || status === 'PARTIALLY_SIGNED') {
    return 'Không thể tạo hoặc thay đổi phụ lục trong khi quy trình ký hợp đồng gốc đang diễn ra.';
  }
  if (status === 'CANCELLED') {
    return 'Hợp đồng đã hủy không thể nhận thêm hoặc thay đổi phụ lục.';
  }
  return 'Hợp đồng đã lưu trữ không thể nhận thêm hoặc thay đổi phụ lục.';
}
