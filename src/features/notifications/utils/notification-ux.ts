import {
  BellRing,
  CalendarX2,
  CircleCheckBig,
  FileDown,
  MailCheck,
  MailMinus,
  MailWarning,
  MailX,
  type LucideIcon,
} from 'lucide-react';

import { ApiError } from '@/lib/api/api-error';
import type { StatusTone } from '@/lib/status-tone';
import type { AppNotification, ReminderItem } from '../api/notification-api';

export function notificationActionPath(path: string | null): string | null {
  return path &&
    /^\/app\/(contracts\/[a-f0-9-]+(?:\/appendices\/[a-f0-9-]+)?|signing)$/.test(
      path,
    )
    ? path
    : null;
}
export function emailStatusLabel(status: AppNotification['status']): string {
  return {
    PENDING: 'Email đang chờ gửi / thử lại',
    SENT: 'Nhà cung cấp đã tiếp nhận email',
    FAILED: 'Email gửi thất bại',
    CANCELLED: 'Đã bỏ lời nhắc không còn phù hợp',
  }[status];
}
export interface NotificationVisual {
  label: string;
  tone: StatusTone;
  icon: LucideIcon;
}

const typeVisuals: Record<AppNotification['type'], NotificationVisual> = {
  SIGNING_REMINDER: { label: 'Nhắc ký', tone: 'warning', icon: BellRing },
  SIGNING_COMPLETED: {
    label: 'Đã ký đủ',
    tone: 'success',
    icon: CircleCheckBig,
  },
  DOCUMENT_EXPIRED: { label: 'Hết hạn', tone: 'orange', icon: CalendarX2 },
  GUEST_DOCUMENT_READY: {
    label: 'Tài liệu sẵn sàng',
    tone: 'info',
    icon: FileDown,
  },
};

export function notificationTypeVisual(
  type: AppNotification['type'],
): NotificationVisual {
  return typeVisuals[type];
}

const emailVisuals: Record<
  AppNotification['status'],
  Pick<NotificationVisual, 'tone' | 'icon'>
> = {
  PENDING: { tone: 'warning', icon: MailWarning },
  SENT: { tone: 'neutral', icon: MailCheck },
  FAILED: { tone: 'destructive', icon: MailX },
  CANCELLED: { tone: 'neutral', icon: MailMinus },
};

export function emailStatusVisual(
  status: AppNotification['status'],
): NotificationVisual {
  return { ...emailVisuals[status], label: emailStatusLabel(status) };
}

export function reminderDisabledReason(
  item: ReminderItem,
  now = Date.now(),
): string | null {
  if (item.blockedReason === 'INVITATION_RENEWAL_REQUIRED')
    return 'Cần cấp lại / gửi lại lời mời ký trước.';
  if (item.blockedReason === 'SIGNER_NOT_PENDING')
    return 'Người này không còn lượt ký đang chờ.';
  if (item.blockedReason) return 'Yêu cầu ký không còn mở hoặc đã hết hạn.';
  if (item.nextAllowedAt && Date.parse(item.nextAllowedAt) > now)
    return 'Đã nhắc trong 24 giờ qua. Vui lòng chờ đến lượt tiếp theo.';
  return null;
}
export function notificationErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === 'REMINDER_COOLDOWN')
      return 'Người ký vừa được nhắc. Mỗi người chỉ nhận một lời nhắc trong 24 giờ.';
    if (error.code === 'INVITATION_RENEWAL_REQUIRED')
      return 'Lời mời chưa gửi thành công hoặc đã hết hạn. Hãy cấp lại lời mời trước.';
    if (
      [
        'SIGNING_NOT_OPEN',
        'SIGNER_NOT_PENDING',
        'SIGNING_STATE_CHANGED',
      ].includes(error.code ?? '')
    )
      return 'Trạng thái ký vừa thay đổi. Hãy tải lại danh sách; không cần gửi lời nhắc nữa.';
  }
  return 'Không thể xử lý thông báo lúc này. Vui lòng thử lại.';
}
