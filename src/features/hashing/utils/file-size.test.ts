import { describe, expect, it } from 'vitest';

import { formatFileSize } from './file-size';

describe('file size formatter', () => {
  it('formats binary file-size units', () => {
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(1024)).toContain('KiB');
    expect(formatFileSize(20 * 1024 * 1024)).toContain('20 MiB');
  });

  it('returns a placeholder for invalid sizes', () => {
    expect(formatFileSize(-1)).toBe('—');
    expect(formatFileSize(Number.NaN)).toBe('—');
  });
});
