export function readPositivePage(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

export function updateListPage(
  current: URLSearchParams,
  page: number,
): URLSearchParams {
  const next = new URLSearchParams(current);
  next.set('page', String(Math.max(1, Math.trunc(page))));
  return next;
}

export function updateListFilter(
  current: URLSearchParams,
  name: string,
  value: string,
): URLSearchParams {
  const next = new URLSearchParams(current);
  next.delete('page');

  if (value) {
    next.set(name, value);
  } else {
    next.delete(name);
  }

  return next;
}
