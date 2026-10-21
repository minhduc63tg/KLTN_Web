/** UX hint only; backend rechecks dates and permissions during every mutation. */
export function readArchiveScope(
  value: string | null,
): 'working' | 'archived' | 'all' {
  return value === 'archived' || value === 'all' ? value : 'working';
}
export function signingDeadlineReason(
  expiryDate?: string | null,
  now = new Date(),
): string | undefined {
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  return expiryDate && expiryDate.slice(0, 10) < today
    ? 'Đã qua ngày hết hạn của hợp đồng; không thể mở hoặc tiếp tục yêu cầu ký.'
    : undefined;
}
