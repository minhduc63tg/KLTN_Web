import { describe, expect, it } from 'vitest';

import { appendixStatuses } from '@/features/appendices/types/appendix';
import { contractStatuses } from '@/features/contracts/types/contract';

import {
  canAnchorAppendix,
  canAnchorContract,
  getAppendixAnchorDisabledReason,
  getContractAnchorDisabledReason,
  shouldShowAppendixTrustPanel,
} from './anchor-policy';

const anchorableStatuses = new Set(['SIGNED', 'ACTIVE', 'EXPIRED', 'ARCHIVED']);

describe('anchor policy', () => {
  it('matches every backend contract anchor lifecycle state', () => {
    for (const status of contractStatuses) {
      expect(canAnchorContract(status)).toBe(anchorableStatuses.has(status));
      expect(getContractAnchorDisabledReason(status) === undefined).toBe(
        anchorableStatuses.has(status),
      );
    }
  });

  it('matches every backend appendix anchor lifecycle state', () => {
    for (const status of appendixStatuses) {
      expect(canAnchorAppendix(status)).toBe(anchorableStatuses.has(status));
      expect(getAppendixAnchorDisabledReason(status) === undefined).toBe(
        anchorableStatuses.has(status),
      );
    }
  });

  it('shows trust tools after an appendix leaves draft state', () => {
    expect(shouldShowAppendixTrustPanel('DRAFT')).toBe(false);
    expect(shouldShowAppendixTrustPanel('PENDING_SIGNATURE')).toBe(true);
    expect(shouldShowAppendixTrustPanel('SIGNED')).toBe(true);
  });
});
