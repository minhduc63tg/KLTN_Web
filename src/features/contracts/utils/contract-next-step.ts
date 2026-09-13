import type { ContractStatus } from '../types/contract';

export interface ContractNextStep {
  actionLabel: string;
  description: string;
  route: 'versions/new' | 'signers' | 'versions' | `versions/${string}`;
  title: string;
}

export function getContractNextStep(
  status: ContractStatus,
  versionCount: number,
  signingVersionId: string | null = null,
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

  if (status === 'SIGNED' && signingVersionId) {
    return {
      actionLabel: 'Mở phiên bản ký',
      description:
        'Hợp đồng đã được ký hoàn tất. Mở phiên bản đã cố định để ghi nhận và xác minh trên blockchain.',
      route: `versions/${signingVersionId}`,
      title: 'Ghi nhận tài liệu đã ký',
    };
  }

  if (
    signingVersionId &&
    (status === 'ACTIVE' || status === 'EXPIRED' || status === 'ARCHIVED')
  ) {
    return {
      actionLabel: 'Xác minh phiên bản ký',
      description:
        'Mở phiên bản đã ký để kiểm tra hash tài liệu và dữ liệu blockchain hiện tại.',
      route: `versions/${signingVersionId}`,
      title: 'Xác thực tài liệu hợp đồng',
    };
  }

  if (status === 'CANCELLED' && signingVersionId) {
    return {
      actionLabel: 'Xem phiên bản ký',
      description:
        'Hợp đồng đã huỷ không thể tạo anchor mới; phiên bản ký vẫn có thể được mở để tra cứu.',
      route: `versions/${signingVersionId}`,
      title: 'Tra cứu phiên bản ký',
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
