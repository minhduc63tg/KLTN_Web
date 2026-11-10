import { describe, expect, it } from 'vitest';

import { entityAvatarPalette, getEntityAvatarTone } from './entity-avatar-tone';

describe('getEntityAvatarTone', () => {
  it('is stable for the same name regardless of case and spacing', () => {
    expect(getEntityAvatarTone('Tập đoàn Sao Mai')).toBe(
      getEntityAvatarTone('  tập đoàn sao mai '),
    );
  });

  it('always returns a palette tone', () => {
    for (const name of ['', 'A', 'Công ty TNHH Phú Trách', '株式会社']) {
      expect(entityAvatarPalette).toContain(getEntityAvatarTone(name));
    }
  });
});
