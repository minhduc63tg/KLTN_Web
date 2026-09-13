import { formatDateTime } from '@/lib/formatters/date';

export function formatChainTimestamp(value: string | null): string {
  if (value === null) return 'Chưa ghi nhận';
  if (!/^(0|[1-9]\d*)$/.test(value)) return '—';

  const seconds = Number(value);
  if (!Number.isSafeInteger(seconds)) return '—';

  const date = new Date(seconds * 1_000);
  return Number.isNaN(date.getTime())
    ? '—'
    : formatDateTime(date.toISOString());
}
