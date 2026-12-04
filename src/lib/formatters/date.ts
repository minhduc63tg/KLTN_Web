// One numeric style everywhere (dd/mm/yyyy), matching formatDateOnly, instead
// of the abbreviated "12 thg 11, 2026" that `dateStyle: 'medium'` produces.
const dateFormatter = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

const dateTimeFormatter = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : dateFormatter.format(date);
}

export function formatDateTime(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : dateTimeFormatter.format(date);
}

export function toDateInputValue(value: string | null): string {
  return value?.slice(0, 10) ?? '';
}

export function formatDateOnly(value: string | null): string {
  if (!value) {
    return 'Chưa thiết lập';
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) {
    return '—';
  }

  const [, year, month, day] = match;
  return `${day}/${month}/${year}`;
}
