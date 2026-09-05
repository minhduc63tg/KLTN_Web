import { describe, expect, it } from 'vitest';

import { contractStatuses } from '../types/contract';
import { getContractStatusPresentation } from './contract-status';

describe('contract status presentation', () => {
  it('maps every backend contract status', () => {
    for (const status of contractStatuses) {
      expect(getContractStatusPresentation(status).label).not.toBe('');
    }
  });
});
