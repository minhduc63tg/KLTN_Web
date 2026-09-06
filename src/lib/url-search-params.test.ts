import { describe, expect, it } from 'vitest';

import {
  readPositivePage,
  updateListFilter,
  updateListPage,
} from './url-search-params';

describe('list URL search params', () => {
  it.each([null, '', '0', '-1', '1.5', 'abc'])(
    'falls back to page 1 for %s',
    (value) => {
      expect(readPositivePage(value)).toBe(1);
    },
  );

  it('reads a positive integer page', () => {
    expect(readPositivePage('12')).toBe(12);
  });

  it('updates the page while preserving active filters', () => {
    const result = updateListPage(
      new URLSearchParams('search=contract&status=DRAFT&page=2'),
      3,
    );

    expect(result.toString()).toBe('search=contract&status=DRAFT&page=3');
  });

  it('resets pagination when a filter changes', () => {
    const result = updateListFilter(
      new URLSearchParams('page=4&status=DRAFT'),
      'search',
      'abc',
    );

    expect(result.get('page')).toBeNull();
    expect(result.get('status')).toBe('DRAFT');
    expect(result.get('search')).toBe('abc');
  });

  it('removes an empty filter', () => {
    const result = updateListFilter(
      new URLSearchParams('page=2&search=abc'),
      'search',
      '',
    );

    expect(result.toString()).toBe('');
  });
});
