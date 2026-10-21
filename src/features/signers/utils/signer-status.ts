import type { SignerStatus } from '../types/signer';

interface SignerStatusPresentation {
  label: string;
  className: string;
}

const presentationByStatus: Record<SignerStatus, SignerStatusPresentation> = {
  PENDING: {
    label: 'Đang chờ',
    className: 'border-warning/25 bg-warning-soft text-warning-foreground',
  },
  OTP_VERIFIED: {
    label: 'Đã xác thực OTP',
    className: 'border-info/20 bg-info-soft text-info-foreground',
  },
  SIGNED: {
    label: 'Đã ký',
    className: 'border-success/20 bg-success-soft text-success-foreground',
  },
  DECLINED: {
    label: 'Từ chối',
    className: 'border-destructive/20 bg-destructive/10 text-destructive',
  },
  EXPIRED: {
    label: 'Hết hạn',
    className: 'border-warning/25 bg-warning-soft text-warning-foreground',
  },
  CANCELLED: {
    label: 'Lượt ký đã kết thúc',
    className: 'border-border bg-muted text-muted-foreground',
  },
};

export function getSignerStatusPresentation(
  status: SignerStatus,
): SignerStatusPresentation {
  return presentationByStatus[status];
}
