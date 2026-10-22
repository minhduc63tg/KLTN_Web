import { describe, expect, it } from 'vitest';
import {
  readAnchorOperationsView,
  updateAnchorOperationsFilter,
} from './anchor-operations-filters';

describe('blockchain operations filter intent', () => {
  it('defaults to all records, including when opening a direct confirmed-status link', () => {
    expect(readAnchorOperationsView(new URLSearchParams())).toBe('ALL');
    expect(
      readAnchorOperationsView(new URLSearchParams('status=CONFIRMED')),
    ).toBe('ALL');
  });
  it('does not carry the attention filter into a newly selected status', () => {
    const next = updateAnchorOperationsFilter(
      new URLSearchParams('view=ATTENTION&page=4&deployment=ALL&search=CTR'),
      'status',
      'CONFIRMED',
    );
    expect(next.get('status')).toBe('CONFIRMED');
    expect(next.get('view')).toBe('ALL');
    expect(next.has('page')).toBe(false);
    expect(next.get('search')).toBe('CTR');
    expect(next.get('deployment')).toBe('ALL');
  });
  it('retains attention only when deliberately selected', () => {
    const next = updateAnchorOperationsFilter(
      new URLSearchParams('view=ALL&status=CONFIRMED&page=2'),
      'view',
      'ATTENTION',
    );
    expect(readAnchorOperationsView(next)).toBe('ATTENTION');
    expect(next.get('status')).toBe('CONFIRMED');
    expect(next.has('page')).toBe(false);
  });
});
