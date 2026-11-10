import type { StatusTone } from '@/lib/status-tone';

import type { ContractStatus } from '../types/contract';

export const EXPIRY_SOON_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

export type ContractExpiryState = 'expired' | 'soon' | null;

const closedStatuses: ReadonlySet<ContractStatus> = new Set([
  'CANCELLED',
  'REJECTED',
  'ARCHIVED',
]);

/**
 * Flags an expiry date that has passed or falls within the next 30 days.
 * Closed contracts are not flagged; their expiry no longer needs attention.
 */
export function getContractExpiryState(
  expiryDate: string | null,
  status: ContractStatus,
  now: Date = new Date(),
): ContractExpiryState {
  if (!expiryDate || closedStatuses.has(status)) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(expiryDate);
  if (!match) return null;
  const [, year, month, day] = match;
  const expiry = Date.UTC(Number(year), Number(month) - 1, Number(day));
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((expiry - today) / DAY_MS);
  if (days < 0) return 'expired';
  if (days <= EXPIRY_SOON_DAYS) return 'soon';
  return null;
}

export const expiryStateTone: Record<
  Exclude<ContractExpiryState, null>,
  StatusTone
> = {
  expired: 'orange',
  soon: 'warning',
};
