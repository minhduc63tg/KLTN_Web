import { describe, expect, it } from 'vitest';

import { getDashboardGreeting } from './dashboard-greeting';

describe('dashboard greeting', () => {
  it('chooses the greeting by local hour', () => {
    expect(getDashboardGreeting(new Date(2026, 10, 10, 8))).toBe(
      'Chào buổi sáng',
    );
    expect(getDashboardGreeting(new Date(2026, 10, 10, 12))).toBe(
      'Chào buổi trưa',
    );
    expect(getDashboardGreeting(new Date(2026, 10, 10, 15))).toBe(
      'Chào buổi chiều',
    );
    expect(getDashboardGreeting(new Date(2026, 10, 10, 21))).toBe(
      'Chào buổi tối',
    );
    expect(getDashboardGreeting(new Date(2026, 10, 10, 2))).toBe(
      'Chào buổi tối',
    );
  });
});
