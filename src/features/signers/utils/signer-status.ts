import type { SignerStatus } from '../types/signer';

interface SignerStatusPresentation {
  label: string;
  className: string;
}

const presentationByStatus: Record<SignerStatus, SignerStatusPresentation> = {
  PENDING: {
    label: 'Chờ xác thực',
    className: 'border-amber-200 bg-amber-50 text-amber-700',
  },
  OTP_VERIFIED: {
    label: 'Đã xác thực OTP',
    className: 'border-sky-200 bg-sky-50 text-sky-700',
  },
  SIGNED: {
    label: 'Đã ký',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  DECLINED: {
    label: 'Từ chối',
    className: 'border-red-200 bg-red-50 text-red-700',
  },
  EXPIRED: {
    label: 'Hết hạn',
    className: 'border-orange-200 bg-orange-50 text-orange-700',
  },
};

export function getSignerStatusPresentation(
  status: SignerStatus,
): SignerStatusPresentation {
  return presentationByStatus[status];
}
