import {
  Ban,
  CircleCheck,
  CircleX,
  Clock3,
  KeyRound,
  Lock,
  PenLine,
  TimerOff,
  type LucideIcon,
} from 'lucide-react';

import { toneBadgeClass, type StatusTone } from '@/lib/status-tone';

import type { SignerStatus } from '../types/signer';

export interface SignerStatusPresentation {
  label: string;
  tone: StatusTone;
  icon: LucideIcon;
  className: string;
}

const definitions: Record<
  SignerStatus,
  Omit<SignerStatusPresentation, 'className'>
> = {
  PENDING: { label: 'Đang chờ', tone: 'warning', icon: Clock3 },
  OTP_VERIFIED: { label: 'Đã xác thực OTP', tone: 'info', icon: KeyRound },
  SIGNED: { label: 'Đã ký', tone: 'success', icon: CircleCheck },
  DECLINED: { label: 'Từ chối', tone: 'destructive', icon: CircleX },
  EXPIRED: { label: 'Hết hạn', tone: 'orange', icon: TimerOff },
  CANCELLED: { label: 'Lượt ký đã kết thúc', tone: 'neutral', icon: Ban },
};

/**
 * How a still-pending signer is shown: `action` means the current user can
 * sign right now (highlighted), `locked` means nothing can be done yet.
 */
export type PendingSignerKind = 'default' | 'action' | 'locked';

const pendingOverrides: Record<
  Exclude<PendingSignerKind, 'default'>,
  Pick<SignerStatusPresentation, 'tone' | 'icon'>
> = {
  action: { tone: 'primary', icon: PenLine },
  locked: { tone: 'neutral', icon: Lock },
};

export function getSignerStatusPresentation(
  status: SignerStatus,
  pending?: { label?: string; kind?: PendingSignerKind },
): SignerStatusPresentation {
  let definition = definitions[status];
  if (status === 'PENDING' && pending) {
    const override =
      pending.kind && pending.kind !== 'default'
        ? pendingOverrides[pending.kind]
        : {};
    definition = {
      ...definition,
      ...override,
      label: pending.label ?? definition.label,
    };
  }
  return { ...definition, className: toneBadgeClass[definition.tone] };
}
