import type { AnchoringStrategy, AnchorStatus } from '../types/blockchain';

type StatusVariant = 'success' | 'warning' | 'info' | 'destructive';

export interface AnchorStatusPresentation {
  label: string;
  description: string;
  variant: StatusVariant;
}

const statusPresentations: Record<AnchorStatus, AnchorStatusPresentation> = {
  PENDING: {
    label: 'Đang chuẩn bị',
    description: 'Bản ghi anchor đang được chuẩn bị trước khi gửi giao dịch.',
    variant: 'warning',
  },
  SUBMITTED: {
    label: 'Đã gửi giao dịch',
    description: 'Giao dịch đã được gửi và đang chờ xác nhận đầy đủ.',
    variant: 'info',
  },
  CONFIRMED: {
    label: 'Đã xác nhận',
    description: 'Giao dịch anchor đã được xác nhận và lưu thành công.',
    variant: 'success',
  },
  FAILED: {
    label: 'Không thành công',
    description: 'Yêu cầu anchor không hoàn tất.',
    variant: 'destructive',
  },
};

const strategyLabels: Record<AnchoringStrategy, string> = {
  INDIVIDUAL: 'Ghi nhận riêng lẻ',
  FIXED_BATCH: 'Lô cố định',
  ADAPTIVE_BATCH: 'Lô thích ứng',
};

export function getAnchorStatusPresentation(
  status: AnchorStatus,
): AnchorStatusPresentation {
  return statusPresentations[status];
}

export function getAnchoringStrategyLabel(strategy: AnchoringStrategy): string {
  return strategyLabels[strategy];
}
