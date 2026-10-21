import type { ContractStatus } from '@/features/contracts/types/contract';

const appendixManageableContractStatuses: readonly ContractStatus[] = [
  'DRAFT',
  'SIGNED',
  'ACTIVE',
];

export function canManageAppendicesForContract(
  status: ContractStatus,
  archivedAt?: string | null,
): boolean {
  return !archivedAt && appendixManageableContractStatuses.includes(status);
}

export function getAppendixChangesDisabledReason(
  status: ContractStatus,
  archivedAt?: string | null,
): string | undefined {
  if (archivedAt)
    return 'Hợp đồng đang lưu trữ. Hãy khôi phục hồ sơ trước khi bổ sung hoặc thay đổi phụ lục.';
  if (canManageAppendicesForContract(status)) return undefined;
  if (status === 'PENDING_SIGNATURE' || status === 'PARTIALLY_SIGNED') {
    return 'Không thể tạo hoặc thay đổi phụ lục trong khi quy trình ký hợp đồng gốc đang diễn ra.';
  }
  if (status === 'CANCELLED') {
    return 'Hợp đồng đã hủy không thể nhận thêm hoặc thay đổi phụ lục.';
  }
  if (status === 'REJECTED')
    return 'Yêu cầu ký hợp đồng đã bị từ chối; không thể bổ sung phụ lục.';
  if (status === 'EXPIRED')
    return 'Hợp đồng đã hết hạn; không thể mở quy trình phụ lục mới.';
  return 'Hợp đồng đã lưu trữ không thể nhận thêm hoặc thay đổi phụ lục.';
}
