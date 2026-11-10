import { describe, expect, it } from 'vitest';

import { contractStatuses } from '../types/contract';
import { getContractStatusPresentation } from './contract-status';

describe('contract status presentation', () => {
  it('maps every backend contract status to a label, tone and icon', () => {
    for (const status of contractStatuses) {
      const presentation = getContractStatusPresentation(status);
      expect(presentation.label).not.toBe('');
      expect(presentation.icon).toBeTruthy();
      expect(presentation.className).not.toBe('');
    }
  });

  it('keeps statuses with different meaning visually distinct', () => {
    const tone = (
      status: Parameters<typeof getContractStatusPresentation>[0],
    ) => getContractStatusPresentation(status).tone;
    expect(tone('SIGNED')).not.toBe(tone('ACTIVE'));
    expect(tone('PENDING_SIGNATURE')).not.toBe(tone('EXPIRED'));
    expect(tone('CANCELLED')).not.toBe(tone('REJECTED'));
  });
});
