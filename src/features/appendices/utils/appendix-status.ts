import type { AppendixStatus } from '../types/appendix';

interface AppendixStatusPresentation {
  label: string;
  className: string;
}

const presentationByStatus: Record<AppendixStatus, AppendixStatusPresentation> =
  {
    DRAFT: {
      label: 'Bản nháp',
      className: 'border-slate-200 bg-slate-100 text-slate-700',
    },
    PENDING_SIGNATURE: {
      label: 'Chờ ký',
      className: 'border-amber-200 bg-amber-50 text-amber-700',
    },
    SIGNED: {
      label: 'Đã ký',
      className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    },
    ACTIVE: {
      label: 'Có hiệu lực',
      className: 'border-green-200 bg-green-50 text-green-700',
    },
    EXPIRED: {
      label: 'Hết hạn',
      className: 'border-orange-200 bg-orange-50 text-orange-700',
    },
    CANCELLED: {
      label: 'Đã huỷ',
      className: 'border-red-200 bg-red-50 text-red-700',
    },
    ARCHIVED: {
      label: 'Lưu trữ',
      className: 'border-zinc-200 bg-zinc-100 text-zinc-700',
    },
  };

export function getAppendixStatusPresentation(
  status: AppendixStatus,
): AppendixStatusPresentation {
  return presentationByStatus[status];
}
