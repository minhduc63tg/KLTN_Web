import { describe, expect, it } from 'vitest';

import { appendixStatuses } from '../types/appendix';
import { getAppendixStatusPresentation } from './appendix-status';

describe('appendix status presentation', () => {
  it('maps every backend appendix status', () => {
    for (const status of appendixStatuses) {
      expect(getAppendixStatusPresentation(status).label).not.toBe('');
    }
  });
});
