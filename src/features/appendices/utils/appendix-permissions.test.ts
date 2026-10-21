import { describe, expect, it } from 'vitest';

import {
  canManageAppendicesForContract,
  getAppendixChangesDisabledReason,
} from './appendix-permissions';

describe('appendix permissions', () => {
  it.each(['DRAFT', 'SIGNED', 'ACTIVE'] as const)(
    'allows appendix drafts for %s contracts',
    (status) => {
      expect(canManageAppendicesForContract(status)).toBe(true);
      expect(getAppendixChangesDisabledReason(status)).toBeUndefined();
    },
  );

  it.each([
    'PENDING_SIGNATURE',
    'PARTIALLY_SIGNED',
    'CANCELLED',
    'EXPIRED',
    'REJECTED',
    'ARCHIVED',
  ] as const)('blocks appendix changes for %s contracts', (status) => {
    expect(canManageAppendicesForContract(status)).toBe(false);
    expect(getAppendixChangesDisabledReason(status)).toBeTruthy();
  });
});
