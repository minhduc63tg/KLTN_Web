import type { ContractStatus } from '../types/contract';

export interface ContractNextStep {
  actionLabel: string;
  description: string;
  route: 'versions/new' | 'signers' | 'versions';
  title: string;
}

export function getContractNextStep(
  status: ContractStatus,
  versionCount: number,
): ContractNextStep {
  if (status === 'DRAFT' && versionCount === 0) {
    return {
      actionLabel: 'Tạo phiên bản đầu tiên',
      description:
        'Hợp đồng cần ít nhất một phiên bản tài liệu trước khi có thể bắt đầu quy trình ký.',
      route: 'versions/new',
      title: 'Bổ sung tài liệu hợp đồng',
    };
  }

  if (status === 'DRAFT') {
    return {
      actionLabel: 'Thiết lập người ký',
      description:
        'Tài liệu đã sẵn sàng. Tiếp tục thêm người ký và kiểm tra điều kiện trước khi bắt đầu.',
      route: 'signers',
      title: 'Chuẩn bị quy trình ký',
    };
  }

  if (status === 'PENDING_SIGNATURE' || status === 'PARTIALLY_SIGNED') {
    return {
      actionLabel: 'Theo dõi người ký',
      description:
        'Quy trình ký đã bắt đầu. Theo dõi trạng thái của từng người ký tại đây.',
      route: 'signers',
      title: 'Theo dõi tiến độ ký',
    };
  }

  return {
    actionLabel: 'Xem các phiên bản',
    description:
      'Xem lại tài liệu và lịch sử phiên bản thuộc hồ sơ hợp đồng này.',
    route: 'versions',
    title: 'Tra cứu hồ sơ hợp đồng',
  };
}
