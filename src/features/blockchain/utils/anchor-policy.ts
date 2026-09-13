import type { AppendixStatus } from '@/features/appendices/types/appendix';
import type { ContractStatus } from '@/features/contracts/types/contract';

const anchorableContractStatuses = new Set<ContractStatus>([
  'SIGNED',
  'ACTIVE',
  'EXPIRED',
  'ARCHIVED',
]);

const anchorableAppendixStatuses = new Set<AppendixStatus>([
  'SIGNED',
  'ACTIVE',
  'EXPIRED',
  'ARCHIVED',
]);

export function canAnchorContract(status: ContractStatus): boolean {
  return anchorableContractStatuses.has(status);
}

export function canAnchorAppendix(status: AppendixStatus): boolean {
  return anchorableAppendixStatuses.has(status);
}

export function getContractAnchorDisabledReason(
  status: ContractStatus,
): string | undefined {
  if (canAnchorContract(status)) return undefined;
  if (status === 'CANCELLED') {
    return 'Hợp đồng đã huỷ không thể được ghi nhận mới trên blockchain.';
  }
  if (status === 'DRAFT') {
    return 'Cần bắt đầu quy trình ký và cố định một phiên bản trước.';
  }
  return 'Hợp đồng cần được tất cả người ký hoàn tất trước.';
}

export function getAppendixAnchorDisabledReason(
  status: AppendixStatus,
): string | undefined {
  if (canAnchorAppendix(status)) return undefined;
  if (status === 'CANCELLED') {
    return 'Phụ lục đã huỷ không thể được ghi nhận mới trên blockchain.';
  }
  if (status === 'DRAFT') {
    return 'Cần bắt đầu quy trình ký phụ lục trước.';
  }
  return 'Phụ lục cần được người ký hoàn tất trước.';
}

export function shouldShowAppendixTrustPanel(status: AppendixStatus): boolean {
  return status !== 'DRAFT';
}
