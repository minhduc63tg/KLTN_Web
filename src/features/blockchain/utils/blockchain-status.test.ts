import { describe, expect, it } from 'vitest';

import { anchoringStrategies, anchorStatuses } from '../types/blockchain';
import {
  getAnchoringStrategyLabel,
  getAnchorStatusPresentation,
} from './blockchain-status';

describe('blockchain status presentation', () => {
  it('maps every backend anchor status', () => {
    for (const status of anchorStatuses) {
      expect(getAnchorStatusPresentation(status).label).not.toBe('');
    }
  });

  it('maps every backend anchoring strategy', () => {
    for (const strategy of anchoringStrategies) {
      expect(getAnchoringStrategyLabel(strategy)).not.toBe('');
    }
  });
});
