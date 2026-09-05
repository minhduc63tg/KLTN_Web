import { describe, expect, it } from 'vitest';

import { getAccountRoleLabel, getNextAccountRole } from './account-role';

describe('account role presentation', () => {
  it.each([
    ['USER', 'Người dùng'],
    ['ADMIN', 'Quản trị viên'],
  ] as const)('maps %s to its Vietnamese label', (role, label) => {
    expect(getAccountRoleLabel(role)).toBe(label);
  });

  it('only toggles between the backend account roles', () => {
    expect(getNextAccountRole('USER')).toBe('ADMIN');
    expect(getNextAccountRole('ADMIN')).toBe('USER');
  });
});
