/**
 * Chữ cái viết tắt dùng chung cho mọi avatar mặc định:
 * một từ -> 1 chữ cái, nhiều từ -> chữ đầu của từ đầu và từ cuối.
 */
export function getUserInitials(fullName: string | null | undefined): string {
  const names = (fullName ?? '').trim().split(/\s+/).filter(Boolean);
  const first = names.at(0);
  const last = names.at(-1);
  if (!first || !last) return 'U';

  const initial = (word: string) => Array.from(word).at(0) ?? '';
  const value =
    names.length === 1 ? initial(first) : `${initial(first)}${initial(last)}`;
  return value.toLocaleUpperCase('vi-VN') || 'U';
}
