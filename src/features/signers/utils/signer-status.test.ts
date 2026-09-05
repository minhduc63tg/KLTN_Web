import { describe, expect, it } from 'vitest';

import { signerStatuses } from '../types/signer';
import { getSignerStatusPresentation } from './signer-status';

describe('signer status presentation', () => {
  it('maps every backend signer status', () => {
    for (const status of signerStatuses) {
      expect(getSignerStatusPresentation(status).label).not.toBe('');
    }
  });
});
