export type DayPeriod = 'morning' | 'noon' | 'afternoon' | 'evening';

export function getDayPeriod(date: Date = new Date()): DayPeriod {
  const hour = date.getHours();
  if (hour >= 5 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 13) return 'noon';
  if (hour >= 13 && hour < 18) return 'afternoon';
  return 'evening';
}

const greetings: Record<DayPeriod, string> = {
  morning: 'Chào buổi sáng',
  noon: 'Chào buổi trưa',
  afternoon: 'Chào buổi chiều',
  evening: 'Chào buổi tối',
};

export function getDashboardGreeting(date: Date = new Date()): string {
  return greetings[getDayPeriod(date)];
}

const longDateFormatter = new Intl.DateTimeFormat('vi-VN', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

/**
 * Sentence case: only the first letter is raised. CSS `capitalize` would also
 * turn "tháng" into "Tháng", which is not how Vietnamese dates are written.
 */
export function formatDashboardDate(date: Date = new Date()): string {
  const value = longDateFormatter.format(date);
  return value.charAt(0).toLocaleUpperCase('vi-VN') + value.slice(1);
}
