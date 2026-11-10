import { describe, expect, it } from 'vitest';

import { getUserInitials } from './user-initials';

describe('getUserInitials', () => {
  it('uses the first and last word of a full name', () => {
    expect(getUserInitials('Minh Duc Le')).toBe('ML');
    expect(getUserInitials('  nguyễn  văn an ')).toBe('NA');
  });

  it('uses a single letter for a one-word name', () => {
    expect(getUserInitials('Đức')).toBe('Đ');
  });

  it('falls back to U for an empty name', () => {
    expect(getUserInitials('')).toBe('U');
    expect(getUserInitials(undefined)).toBe('U');
  });
});
