import { describe, expect, it } from 'vitest';
import { readArchiveScope, signingDeadlineReason } from './lifecycle-ux';
describe('lifecycle UX', () => {
  it('defaults invalid archive URL parameters to working records', () => {
    expect(readArchiveScope(null)).toBe('working');
    expect(readArchiveScope('false')).toBe('working');
  });
  it('supports bookmarked archive and all scopes', () => {
    expect(readArchiveScope('archived')).toBe('archived');
    expect(readArchiveScope('all')).toBe('all');
  });
  it('uses the inclusive Vietnam expiry boundary, not the browser timezone', () => {
    expect(
      signingDeadlineReason('2026-10-19', new Date('2026-10-19T16:59:59Z')),
    ).toBeUndefined();
    expect(
      signingDeadlineReason('2026-10-19', new Date('2026-10-19T17:00:00Z')),
    ).toBeTruthy();
  });
  it('does not invent a deadline when no expiry was set', () => {
    expect(signingDeadlineReason(null)).toBeUndefined();
  });
});
