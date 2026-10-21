import type { AppendixStatus } from '../types/appendix';

interface AppendixStatusPresentation {
  label: string;
  className: string;
}

const presentationByStatus: Record<AppendixStatus, AppendixStatusPresentation> =
  {
    DRAFT: {
      label: 'Bản nháp',
      className: 'border-border bg-muted text-muted-foreground',
    },
    PENDING_SIGNATURE: {
      label: 'Chờ ký',
      className: 'border-warning/25 bg-warning-soft text-warning-foreground',
    },
    SIGNED: {
      label: 'Đã ký',
      className: 'border-success/20 bg-success-soft text-success-foreground',
    },
    ACTIVE: {
      label: 'Có hiệu lực',
      className: 'border-success/20 bg-success-soft text-success-foreground',
    },
    EXPIRED: {
      label: 'Hết hạn',
      className: 'border-warning/25 bg-warning-soft text-warning-foreground',
    },
    CANCELLED: {
      label: 'Đã hủy yêu cầu ký',
      className: 'border-destructive/20 bg-destructive/10 text-destructive',
    },
    ARCHIVED: {
      label: 'Lưu trữ',
      className: 'border-border bg-muted text-muted-foreground',
    },
    REJECTED: {
      label: 'Bị từ chối ký',
      className: 'border-destructive/20 bg-destructive/10 text-destructive',
    },
  };

export function getAppendixStatusPresentation(
  status: AppendixStatus,
): AppendixStatusPresentation {
  return presentationByStatus[status];
}
